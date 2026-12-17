import { guide } from './guide.js';
import {examples, icons, marks} from './data.js';
import {analyze, key, normal} from './rules.js';

const $=id=>document.getElementById(id);
const store='oficina-abierta:demo-v2';
const get=k=>{try{return localStorage.getItem(k)}catch{return null}};
let en=(get(store+':lang')||get('portfolio-locale'))==='en';
const t=(es,eng)=>en?eng:es;
const stages=()=>t(['Por evaluar','Preparación','Enviadas','Entrevistas'],['To review','Preparing','Applied','Interviews']);
const labels=()=>t(['Recomendada','Posible','Baja prioridad'],['Good fit','Review','Low priority']);
const modes=()=>({remote:t('Remoto','Remote'),hybrid:t('Híbrido','Hybrid'),unknown:t('A confirmar','Unspecified')});
const actions=()=>t(['Revisar requisitos','Preparar candidatura','Revisar respuesta','Preparar entrevista'],['Check requirements','Prepare application','Check for replies','Prepare interview']);
const sample=()=>({limit:1,list:false,jobs:examples.map(([company,title,body,stage,pay,age],id)=>({company,title,body,stage,pay,id,updated:Date.now()-age*86400000,history:[stage]}))});
let state=sample(), volatile=false,drag=null,timer,returnId;
try{
  const s=JSON.parse(get(store));
  if(s&&Number.isInteger(s.limit)&&s.limit>=0&&s.limit<=5&&Array.isArray(s.jobs)&&s.jobs.length<=50&&s.jobs.every(j=>[j.company,j.title,j.body,j.pay].every(x=>typeof x==='string')&&Number.isInteger(j.id)&&[0,1,2,3].includes(j.stage)&&Array.isArray(j.history)))state=s;
}catch{}
function persist(){
  try{localStorage.setItem(store,JSON.stringify(state));localStorage.setItem(store+':lang',en?'en':'es')}
  catch{volatile=true}
}
function el(tag,cls='',text){
  const e=document.createElement(tag);
  if(cls)e.className=cls;
  if(text!==undefined)e.textContent=text;
  return e;
}
function art(d,size,fill=false){
  const ns='http://www.w3.org/2000/svg',svg=document.createElementNS(ns,'svg'),path=document.createElementNS(ns,'path');
  svg.setAttribute('viewBox',fill?'0 0 32 32':'0 0 24 24');
  svg.setAttribute('width',size);svg.setAttribute('height',size);svg.setAttribute('aria-hidden','true');
  for(const [k,v] of Object.entries(fill?{fill:'currentColor','fill-rule':'evenodd'}:{fill:'none',stroke:'currentColor','stroke-width':1.8,'stroke-linecap':'round','stroke-linejoin':'round'}))path.setAttribute(k,v);
  path.setAttribute('d',d);svg.append(path);return svg;
}
const icon=(id,size=17)=>art(icons[id],size);
function button(text,handler,cls=''){
  const b=el('button',cls,text);b.type='button';b.onclick=handler;return b;
}
function copy(id,label,symbol){
  $(id).replaceChildren(label);
  if(symbol)$(id).prepend(icon(symbol));
}
function toast(msg){
  clearTimeout(timer);$('toast').textContent=msg;
  timer=setTimeout(()=>$('toast').textContent='',3000);
}
function frame(){
  document.documentElement.lang=en?'en':'es';
  copy('back',t('Portfolio','Portfolio'),'back');
  copy('reset',t('Restablecer','Reset'),'reset');
  copy('lang',en?'ES':'EN');
  copy('demo',t('DEMO INTERACTIVA','INTERACTIVE DEMO'));
  copy('title',t('Mis postulaciones','My applications'));
  copy('hint',t('Evaluá ofertas y mové tarjetas entre etapas. Los datos son ficticios.','Review job requirements and move cards between stages. All data is fictional.'));
  copy('tour',t('Recorrido guiado','Guided tour'),'arrow');
  copy('new',t('Agregar vacante','Add job'),'plus');
  copy('kanban',t('Tablero','Board'),'board');copy('list',t('Lista','List'),'list');
  copy('magnify','','search');
  $('query').placeholder=t('Buscar puesto o empresa','Search roles or companies');
  $('query').setAttribute('aria-label',$('query').placeholder);
  $('filter').setAttribute('aria-label',t('Prioridad','Priority'));
  const prev=$('filter').value;
  $('filter').replaceChildren(...[t('Toda prioridad','All priorities'),...labels()].map((s,i)=>new Option(s,i?String(i-1):'')));
  $('filter').value=prev;
  copy('case',t('Caso técnico ↗','Case study ↗'));
  copy('about',t('Cómo funciona','How it works'),'box');
  $('close').setAttribute('aria-label',t('Cerrar','Close'));
  render();
}
function details(j){return analyze(j.body,state.limit)}
function logo(j){
  const e=el('span','logo l'+j.id%9);
  if(j.id<9)e.append(art(marks[j.id],24,true));else e.textContent=j.company[0].toUpperCase();
  return e;
}
function badge(a){return el('span','badge r'+a.rank,labels()[a.rank])}
function move(j,stage){
  if(j.stage===stage)return;
  const old=j.stage;
  j.stage=stage;j.history.push(stage);j.updated=Date.now();
  persist();render();
  toast(j.company+' · '+stages()[old]+' → '+stages()[stage]);
}
function card(j){
  const a=details(j),c=el('article','card');
  c.draggable=true;
  const head=button('',()=>openJob(j),'open');
  head.id='job-'+j.id;
  const who=el('span','who');
  who.append(el('span','company',j.company),el('strong','',j.title));
  head.append(logo(j),who,icon('external',16));
  const meta=el('div','meta');
  meta.append(icon('pin',15),modes()[a.mode]);
  if(j.pay)meta.append(el('span','pay',j.pay));
  const foot=el('div','foot');
  const age=Math.max(0,Math.floor((Date.now()-j.updated)/86400000));
  const updated=el('span','updated',age?age+' d':t('Hoy','Today'));
  updated.prepend(icon('clock',14));
  updated.title=t('Última actualización','Last update');
  const menu=button('•••',()=>openJob(j),'more');
  menu.setAttribute('aria-label',t('Mover o editar ','Move or edit ')+j.company);
  foot.append(badge(a),updated,menu);
  c.append(head,meta,foot);
  c.onclick=e=>{if(!e.target.closest('button'))openJob(j)};
  c.ondragstart=e=>{drag=j;e.dataTransfer.setData('text/plain',String(j.id));e.dataTransfer.effectAllowed='move';c.classList.add('dragging')};
  c.ondragend=()=>{drag=null;c.classList.remove('dragging');document.querySelectorAll('.over').forEach(e=>e.classList.remove('over'))};
  return c;
}
function render(){
  $('board').classList.toggle('rows',!!state.list);
  $('list').setAttribute('aria-pressed',!!state.list);
  $('kanban').setAttribute('aria-pressed',!state.list);
  const d=state.limit;
  copy('prefs',d?t('Oficina · hasta '+d+(d===1?' día':' días'),'Office · up to '+d+(d===1?' day':' days')):t('Solo remoto','Remote only'),'tune');
  copy('privacy',volatile?t('Cambios solo en esta pestaña','Changes in this tab only'):t('Simulación · Cambios guardados en este navegador','Simulation · Changes saved in this browser'),'shield');
  const q=normal($('query').value),f=$('filter').value;
  const visible=state.jobs.filter(j=>normal(j.company+' '+j.title).includes(q)&&(!f||details(j).rank===+f));
  const board=$('board');board.replaceChildren();
  if(!visible.length){
    const box=el('div','empty');
    box.append(el('h2','',t('Sin coincidencias','No matches')),button(t('Limpiar filtros','Clear filters'),clear));
    board.append(box);return;
  }
  stages().forEach((name,i)=>{
    const col=el('section','col s'+i),jobs=visible.filter(j=>j.stage===i);
    const h=el('div','colhead'),add=button('',()=>edit(null,i),'add');
    add.append(icon('plus',18));add.setAttribute('aria-label',t('Agregar a ','Add to ')+name);
    h.append(el('span','dot'),el('h2','',name),el('span','count',jobs.length),add);
    col.append(h,...jobs.map(card));
    if(!jobs.length)col.append(el('p','drop',t('Soltá una tarjeta acá','Drop a card here')));
    col.ondragover=e=>{if(drag){e.preventDefault();col.classList.add('over')}};
    col.ondragleave=e=>{if(!col.contains(e.relatedTarget))col.classList.remove('over')};
    col.ondrop=e=>{e.preventDefault();if(drag)move(drag,i);drag=null;col.classList.remove('over')};
    board.append(col);
  });
}
function clear(){ $('query').value='';$('filter').value='';render() }
function modal(title){
  const m=$('modal');$('modal-title').textContent=title;$('content').replaceChildren();
  if(!m.open){returnId=document.activeElement?.id;m.showModal();}
  m.scrollTop=0;
  return $('content');
}
function close(){ $('modal').close() }
$('modal').onclose=()=>{if(returnId)$(returnId)?.focus({preventScroll:true})};
$('close').onclick=close;
$('modal').onclick=e=>{if(e.target===$('modal')&&e.clientX<$('modal').getBoundingClientRect().left)close()};
function setting(j){
  const row=el('div','days');
  for(let n=0;n<=5;n++){
    const b=button(n,()=>{
      state.limit=n;persist();render();
      if(j)openJob(j);else preferences();
      $('content').querySelector('[aria-pressed=true]').focus({preventScroll:true});
    });
    b.setAttribute('aria-pressed',n===state.limit);row.append(b);
  }
  return row;
}
function preferences(){
  const box=modal(t('Preferencias','Preferences'));
  box.append(el('p','',t('Perfil ficticio · Alex Vega, Argentina, inglés B2.','Sample profile · Alex Vega, Argentina, B2 English.')),
    el('h3','',t('Máximo de días en oficina por semana','Maximum office days per week')),setting(),
    el('p','',t('Elegí 0 para priorizar solo remoto. Cada cambio recalcula todas las tarjetas.','Choose 0 for remote only. Changes update every card.')),
    button(t('Ver resultados','View results'),close,'primary'));
}
function openJob(j){
  const a=details(j),box=modal(j.title);
  returnId='job-'+j.id;
  const top=el('div','line');
  top.append(logo(j),el('b','',j.company),badge(a));box.append(top);
  const select=el('select');
  stages().forEach((s,i)=>select.add(new Option(s,i,false,j.stage===i)));
  select.setAttribute('aria-label',t('Etapa','Stage'));
  box.append(el('h3','',t('Etapa de la simulación','Simulation stage')));
  const bar=el('div','line');
  bar.append(select,button(t('Mover tarjeta','Move card'),()=>{move(j,+select.value);close()},'primary'));box.append(bar);
  box.append(el('p','',t('Próximo paso · ','Next step · ')+actions()[j.stage]));
  const quote=el('blockquote');
  let pos=0;const body=j.body.replace(/\s+/g,' ').trim();
  for(const [index,len] of a.reasons.filter(r=>r.quote).map(r=>[body.indexOf(r.quote),r.quote.length]).sort((x,y)=>x[0]-y[0])){
    if(index<pos)continue;
    quote.append(body.slice(pos,index),el('mark','',body.slice(index,index+len)));pos=index+len;
  }
  quote.append(body.slice(pos));box.append(quote);
  box.append(el('h3','',t('Días en oficina por semana · máximo','Office days per week · maximum')),setting(j));
  const explanations={
    over:t('Exige más días de oficina de los que aceptás.','Attendance exceeds your limit.'),
    fits:t('La frecuencia entra en tu límite.','Attendance is within your limit.'),
    conflict:t('Dice remoto y también pide ir a la oficina.','The listing mentions remote work and office attendance.'),
    check:t('Confirmá la frecuencia semanal.','Confirm the weekly attendance schedule.'),
    remote:t('No se detectaron visitas obligatorias.','No required office visits detected.'),
    unknown:t('Consultá la modalidad del puesto.','Confirm the work arrangement.'),
    geo:t('La residencia solicitada no coincide con Argentina.','The residency rule excludes Argentina.'),
    english:t('Pide inglés avanzado. El perfil de ejemplo acredita B2.','Advanced English requested. The sample profile has B2.'),
    manual:t('La oferta restringe el uso de IA. Prepará la solicitud personalmente.','The posting restricts AI. Write your own application.'),
    experience:t('Revisá la experiencia requerida antes de postularte.','Check experience requirements before applying.')
  };
  for(const r of a.reasons)box.append(el('p','reason r'+r.level,explanations[r.id]));
  if(!a.manual){
    const cv=button(t('Descargar CV ficticio (.txt)','Download sample CV (.txt)'),()=>download(j),'link');
    box.append(cv);
  }
  box.append(el('h3','',t('Historial','History')),el('p','',j.history.map(i=>stages()[i]).join(' → ')));
  const end=el('div','line');
  end.append(button(t('Editar aviso','Edit job'),()=>edit(j,j.stage)),button(t('Probar duplicado','Test duplicate'),()=>save({...j},null)));
  box.append(end);
}
function download(j){
  const qa=/qa|test/i.test(j.title);
  const sample=['Alex Vega · '+t('Perfil ficticio','Fictional profile'),'Argentina | alex@example.invalid | English B2',j.title,'',qa?t('QA manual · Diseñé pruebas de registro y recuperación de acceso en una tienda ficticia.','Manual QA · Designed sign-up and recovery tests for a fictional store.'):t('Soporte · Clasifiqué tickets y documenté soluciones en un entorno de práctica.','Support · Triaged tickets and documented solutions in a practice environment.')];
  const a=el('a');a.href=URL.createObjectURL(new Blob([sample.join('\n')],{type:'text/plain;charset=utf-8'}));
  a.download='Alex-Vega-demo.txt';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),1500);
}
function save(j,old){
  const match=state.jobs.find(x=>x!==old&&key(x)===key(j));
  if(match){
    openJob(match);
    $('content').prepend(el('p','reason r1',t('Aviso repetido. Se conservó la tarjeta existente.','Duplicate detected. The original card was kept.')));
    return;
  }
  if(old)Object.assign(old,j);
  else state.jobs.unshift(j);
  persist();clear();openJob(old||j);
}
function edit(j,stage){
  const box=modal(j?t('Editar aviso','Edit job'):t('Agregar vacante','Add job'));
  if(!j&&state.jobs.length>=50){box.append(el('p','',t('Límite de 50 vacantes. Restablecé la demo.','50 job limit. Reset the demo.')));return}
  const form=el('form');
  form.append(el('p','',t('Usá avisos públicos o ficticios. Evitá incluir datos personales.','Use public or fictional postings. Avoid personal data.')));
  for(const [name,label,max] of [['company',t('Empresa','Company'),65],['title',t('Puesto','Role'),100],['pay',t('Salario mensual (opcional)','Monthly pay (optional)'),32],['body',t('Descripción en español o inglés','English or Spanish description'),8000]]){
    const l=el('label','',label),field=el(name==='body'?'textarea':'input');
    field.name=name;field.maxLength=max;field.required=name!=='pay';field.value=j?.[name]||'';
    field.oninput=()=>field.setCustomValidity('');
    l.append(field);form.append(l);
  }
  const line=el('div','line');
  if(!j)line.append(button(t('Cargar ejemplo','Use sample'),()=>{
    for(const [k,v] of Object.entries({company:'Bruma',title:'QA Analyst',pay:'USD 1.500',body:'Hybrid role. Two days per week in the office. Manual testing and API checks.'})){
      form.elements[k].value=v;form.elements[k].setCustomValidity('');
    }
  }));
  line.append(el('button','primary',t('Analizar y guardar','Analyze and save')));
  form.append(line);box.append(form);
  form.onsubmit=e=>{
    e.preventDefault();
    const data={};
    for(const [k,v] of new FormData(form)){
      data[k]=v.trim();
      if(!data[k]&&k!=='pay'){form.elements[k].setCustomValidity(t('Completá este campo','Required'));form.reportValidity();return}
    }
    save({...data,stage,id:j?.id??Math.max(...state.jobs.map(x=>x.id))+1,history:j?.history||[stage],updated:Date.now()},j);
  };
  form.elements.company.focus();
}
$('tour').onclick=()=>guide({t,modal,el,button,close,badge});
$('new').onclick=()=>edit(null,0);
$('prefs').onclick=preferences;
$('filter').onchange=render;
$('query').oninput=render;
$('lang').onclick=()=>{en=!en;persist();frame()};
$('list').onclick=()=>{state.list=true;persist();render()};
$('kanban').onclick=()=>{state.list=false;persist();render()};
$('reset').onclick=()=>{
  const box=modal(t('¿Restablecer la demo?','Reset the demo?'));
  box.append(el('p','',t('Se quitarán tus cambios y volverán las nueve tarjetas de ejemplo.','Your changes will be replaced by the nine sample cards.')));
  const line=el('div','line');
  line.append(button(t('Cancelar','Cancel'),close),button(t('Restablecer','Reset'),()=>{state=sample();persist();clear();close()},'primary'));
  box.append(line);
};
$('about').onclick=()=>{
  const box=modal(t('Cómo funciona','How it works'));
  box.append(el('p','',t('Abrí Norte y cambiá el límite de uno a tres días. La prioridad mejora, pero quedan dudas por el inglés y la modalidad.','Open Norte and change the limit from one to three days. The priority improves, but English and attendance still need review.')),
  el('p','',t('Podés arrastrar tarjetas o cambiar la etapa desde cada ficha. El historial muestra los movimientos. No se envían postulaciones.','Drag cards or change stages inside each card. History records the moves. No applications are sent.')),
  el('p','',t('Las reglas locales revisan texto y pueden omitir requisitos. Los ejemplos y salarios son ficticios. La demo guarda cambios en este navegador y no usa cuentas ni servicios de IA.','Local rules can miss requirements. Jobs and salaries are fictional. Changes stay in this browser. No accounts or AI services are used.')),
  el('h3','',t('¿Qué hay detrás?', 'Behind the scenes')),
  el('p','',t('En la versión privada, Python reúne avisos y n8n recibe alertas de Gmail. SQLite mantiene el historial. El correo solo sale con una aprobación para esa versión del CV. La demo reproduce esos controles sin conexión a tus cuentas.', 'In the private system, Python collects postings, n8n receives Gmail alerts and SQLite stores history. Email requires approval for the exact résumé version. This demo simulates those controls without connecting to your accounts.')),
  button(t('Probar con Norte','Try Norte'),()=>{clear();openJob(state.jobs.find(j=>j.id===0))},'primary'));
};
frame();
