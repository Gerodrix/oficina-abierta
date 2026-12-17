'use strict';
const $=id=>document.getElementById(id);
const labels=['Recomendada','Posible','Baja prioridad'];
let state,selected=1,timer,busy=false,download;
function el(tag,text,cls){
  const item=document.createElement(tag);
  if(text!==undefined)item.textContent=text;
  if(cls)item.className=cls;
  return item;
}
function notice(text){
  clearTimeout(timer);
  $('toast').textContent=text;
  timer=setTimeout(()=>$('toast').textContent='',3400);
}
async function update(path,payload){
  if(busy)return;
  busy=true;
  try{
    const response=await fetch(path,payload?{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(payload)}:{});
    const data=await response.json();
    if(!response.ok)throw Error(data.error||'No se pudo guardar.');
    state=data;
    if(data.focus)selected=data.focus;
    if(payload)$('filter').value='';
    render();
    if(path==='/add'){
      $('modal').close();
      notice(data.duplicate?'Aviso repetido · Abrimos la ficha existente':'Vacante analizada');
    }
    if(path==='/reset')notice('Ejemplos restablecidos');
    if(path==='/limit')notice('Nuevo resultado · '+labels[data.jobs.find(j=>j.id===selected).rank]);
  }catch(e){
    if($('modal').open)$('error').textContent=e.message;
    else notice('No se pudo actualizar. Verificá el servidor local.');
  }finally{busy=false;}
}
function identity(j,compact){
  const logo=el('span',j.company[0].toUpperCase(),'logo c'+j.id%6);
  logo.setAttribute('aria-hidden','true');
  const name=el(compact?'span':'div');
  name.append(el(compact?'b':'h2',j.title),el('span',j.company+' · '+j.mode,'caption'));
  return [logo,name,el('span',labels[j.rank],'badge tier'+j.rank)];
}
function render(){
  for(const button of $('days').children)button.setAttribute('aria-pressed',String(+button.value===state.limit));
  const jobs=state.jobs.filter(j=>!$('filter').value||j.rank===+$('filter').value);
  $('count').textContent=jobs.length;
  const job=jobs.find(j=>j.id===selected)||jobs[0];
  const list=$('jobs'),detail=$('detail');
  const scroll=list.scrollTop;
  list.replaceChildren();
  detail.replaceChildren();
  if(download)URL.revokeObjectURL(download);
  if(!job){
    list.append(el('p','Sin resultados para este filtro.','empty'));
    detail.append(el('p','Elegí otra prioridad para ver las vacantes.'));
    return;
  }
  selected=job.id;
  for(const j of jobs){
    const row=el('button',undefined,'row');
    row.setAttribute('aria-current',String(j.id===selected));
    row.append(...identity(j,true));
    row.onclick=()=>{
      selected=j.id;render();
      list.querySelector('[aria-current=true]').focus({preventScroll:true});
      if(innerWidth<761)detail.scrollIntoView({block:'nearest'});
    };
    list.append(row);
  }
  list.scrollTop=scroll;
  const current=list.querySelector('[aria-current=true]');
  if(current.offsetTop-list.offsetTop<scroll||current.offsetTop-list.offsetTop+current.offsetHeight>scroll+list.clientHeight)
    list.scrollTop=current.offsetTop-list.offsetTop;
  const head=el('div',undefined,'identity');
  head.append(...identity(job,false));
  const body=el('div',undefined,'body');
  body.append(el('small','TEXTO DEL AVISO'));
  let pos=0;
  const ranges=job.reasons.map(r=>r[3]).filter(Boolean).map(text=>[job.body.toLowerCase().indexOf(text.toLowerCase()),text.length]).sort((a,b)=>a[0]-b[0]);
  for(const [start,length] of ranges){
    if(start<pos)continue;
    body.append(job.body.slice(pos,start),el('mark',job.body.slice(start,start+length)));
    pos=start+length;
  }
  body.append(job.body.slice(pos));
  detail.append(head,body,el('h3','Por qué tiene esta prioridad'));
  for(const [level,title,reason] of job.reasons){
    const item=el('div',undefined,'reason tier'+level);
    const text=el('div');
    text.append(el('b',title),el('p',reason));
    item.append(el('span',['✓','?','!'][level],'icon'),text);
    detail.append(item);
  }
  const bottom=el('div',undefined,'bar bottom');
  const copy=el('button','Probar duplicado');
  copy.onclick=()=>update('/add',{company:job.company,title:job.title,body:job.body});
  bottom.append(copy);
  if(!job.manual){
    const link=el('a','↓  Descargar CV de ejemplo');
    const qa=/qa|test/i.test(job.title);
    const sample=['ALEX VEGA · PERFIL FICTICIO','Argentina | alex@example.invalid | Inglés B2','Puesto objetivo: '+job.title,'',qa?'QA manual · Casos de prueba y reportes de errores':'Soporte técnico · Atención de tickets y SQL','','Proyecto de práctica',qa?'Diseñé casos de prueba para validar el registro y la recuperación de acceso en una tienda de ejemplo.':'Clasifiqué consultas de usuarios y documenté cómo resolver errores de acceso en una mesa de ayuda simulada.','','Material demostrativo. Sin validez para una postulación real.'];
    download=URL.createObjectURL(new Blob([sample.join('\n')],{type:'text/plain;charset=utf-8'}));
    link.href=download;
    link.download='Alex-Vega-'+(qa?'QA':'Soporte')+'.txt';
    bottom.append(link);
  }
  detail.append(bottom);
}
for(let i=0;i<=5;i++){
  const button=el('button',i);
  button.value=i;
  button.onclick=()=>update('/limit',{days:i});
  $('days').append(button);
}
$('new').onclick=()=>{$('add').reset();$('error').textContent='';$('modal').showModal();};
$('close').onclick=()=>$('modal').close();
$('example').onclick=()=>{
  const f=$('add').elements;
  f.company.value='Bruma';f.title.value='QA Analyst';
  f.body.value='Hybrid role in Buenos Aires. Two days per week in the office. Manual testing and API checks.';
};
$('add').onsubmit=e=>{e.preventDefault();update('/add',Object.fromEntries(new FormData(e.target)));};
$('filter').onchange=()=>{if(state)render();};
$('reset').onclick=()=>{if(confirm('¿Descartar los avisos agregados y volver a los seis ejemplos?'))update('/reset',{});};
update('/state');
