// Browser-only subset of the local evaluator. Keep evidence in the original language.
const words='zero one two three four five six seven cero uno dos tres cuatro cinco seis siete un una'.split(' ');
const number=s=>/^\d$/.test(s)?Number(s):words.indexOf(s)>15?1:words.indexOf(s)%8;
const num='([0-7]|'+words.join('|')+')';
const frequency=new RegExp('\\b'+num+'(?:\\s*(?:-|–|a|to)\\s*'+num+')?\\s+(?:dias?|days?|visitas?)(?:\\s+(?:presencial(?:es)?|en (?:la )?oficina|in (?:the )?office|on[- ]site))?\\s+(?:(?:por |a |per |cada |a la |/)(?:semana|week|mes|month)|semanales?|mensuales?|weekly|monthly)\\b','g');
export const normal=s=>s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/\s+/g,' ').trim();
export const key=j=>JSON.stringify([j.title,j.company,j.body].map(normal));
export function analyze(body,limit){
  const original=body.trim().replace(/\s+/g,' '),t=normal(original);
  let days=null,monthly=false,proof='',rank=0;
  const reasons=[];
  function add(level,id,match){
    rank=Math.max(level,rank);
    reasons.push({id,level,quote:typeof match==='string'?match:match?original.slice(match.index,match.index+match[0].length):''});
  }
  for(const m of t.matchAll(frequency)){
    const before=t.slice(0,m.index).split(/[.!?;]/).pop().slice(-48);
    const after=t.slice(m.index+m[0].length).split(/[.!?;]/)[0].slice(0,45);
    if(!/office|oficina|presencial|on.site|visita|hybrid|hibrid/.test(before+m[0]+after)&&!/(hybrid|hibrid[ao])[.:] *$/.test(t.slice(0,m.index)))continue;
    if(/(remote( work)?|remoto|desde casa|work from home) *$/.test(before))continue;
    const n=number(m[2]||m[1]);
    if(/mes|month|mensual/.test(m[0]))monthly=true;
    else if(days===null||n>days){days=n;proof=original.slice(m.index,m.index+m[0].length);}
  }
  const weekly=t.match(/presencial (?:de )?lunes a viernes|five days in (?:the )?office/);
  if(weekly){days=5;proof=weekly;}
  const remote=t.match(/\b(remote|remot[ao]|teletrabajo)\b/);
  const hybrid=t.match(/\b(hybrid|hibrid[ao]|presencial|on.site)\b/);
  const mode=days>0||monthly||hybrid?'hybrid':remote?'remote':'unknown';
  if(days!==null){
    add(days>limit?2:0,days>limit?'over':'fits',proof);
    if(remote&&days)add(1,'conflict',remote);
  }else if(monthly||hybrid)add(limit?1:2,'check',hybrid);
  else if(remote)add(0,'remote',remote);
  else add(1,'unknown');
  const geo=t.match(/\b(?:us residents only|(?:must (?:be based|reside|live) in|residir en|residencia en|solo residentes en) (?:the )?(?:united states|us|canada|chile|peru|mexico|colombia|brasil|spain|espana|uruguay))\b/);
  if(geo&&!/no (se requiere|es necesario) $/.test(t.slice(0,geo.index)))add(2,'geo',geo);
  const english=t.match(/\b(?:full english fluency|english fluency required|fluent english|ingles (?:avanzado|c[12])|english c[12])\b(?! (?:is not required|no es obligatorio|no es necesario))/);
  if(english&&!/no se requiere $/.test(t.slice(0,english.index)))add(1,'english',english);
  const exp=t.match(/semi[- ]senior|(?:real|prior) saas support experience|\d+\+? (?:years of experience|anos de experiencia)/);
  if(exp)add(1,'experience',exp);
  const manual=t.match(/(?:do not use|must not use|prohibido|no se permite|sin usar) [^.!?]{0,35}?\b(?:ia|ai|chatgpt|inteligencia artificial)\b|(?:ai|ia)(?: tools)? (?:are )?(?:prohibited|not allowed)/);
  if(manual)add(1,'manual',manual);
  return {days,mode,rank,reasons,manual:!!manual};
}
