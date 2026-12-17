import { initial, transition } from './simulation.js';
import { analyze, key } from './rules.js';
import { examples } from './data.js';

// Cada recorrido usa ejemplos nuevos, incluso si el visitante editó el tablero.
export function guide({ t, modal, el, button, close, badge }) {
  let step = 0, limit = 1, copies = 1, packet = initial();
  const [company, title, body] = examples[0];
  const titles = t(
    ['¿Remoto o híbrido?', 'Un aviso, una tarjeta', '¿Qué pasa si cambia el CV?'],
    ['Remote or hybrid?', 'One job, one card', 'What if the résumé changes?']
  );

  function render(focus) {
    const box = modal(titles[step]);
    const progress = el('div', 'progress');
    progress.append(el('strong', '', t('Paso ', 'Step ') + (step + 1) + ' / 3'));
    titles.forEach((_, i) => progress.append(el('span', i <= step ? 'done' : '')));
    box.append(progress);
    const live = el('div', 'scenario');
    live.setAttribute('aria-live', 'polite');
    const control = (label, fn, id, cls='') => {
      const b = button(label, fn, cls);
      b.id = 'guide-' + id;
      return b;
    };
    if (step === 0) {
      const fit = analyze(body, limit);
      box.append(el('p', '', t(
        'El aviso menciona trabajo remoto. ¿Qué cambia si Alex acepta ir tres días por semana?',
        'The listing says remote. What changes if Alex can commute three days a week?'
      )));
      const quote = el('blockquote');
      quote.append('Remote position in Buenos Aires. Hybrid ', el('mark', '', 'three days a week'), ' in office. Full English fluency required.');
      live.append(quote);
      const options = el('div', 'line');
      for (const n of [1, 3]) {
        const b = control(n === 1 ? t('1 día', '1 day') : t('3 días', '3 days'),
          () => { limit = n; render('limit'+n); }, 'limit'+n);
        b.setAttribute('aria-pressed', n === limit);
        options.append(b);
      }
      live.append(options, badge(fit), el('p','',limit === 1
        ? t('Tres días superan el límite de uno. Probá cambiarlo a tres.', 'Three days exceed the one-day limit. Try setting it to three.')
        : t('La asistencia encaja. Todavía hay que confirmar el inglés B2 de Alex y aclarar la modalidad.', 'Attendance fits. Alex still needs to check whether B2 English is enough and clarify the work arrangement.')));
    } else if (step === 1) {
      const jobs = new Set([key({company, title, body})]);
      if (copies > 1) jobs.add(key({company: company.toUpperCase(), title, body: '  '+body+'  '}));
      box.append(el('p', '', t(
        'La misma oferta llega por segunda vez, con espacios extra y el nombre de la empresa en mayúsculas.',
        'The same job arrives again with extra spaces and an uppercase company name.'
      )));
      live.append(el('strong', '', company+' · '+title),
        el('p','', copies+(copies===1?t(' entrada recibida',' incoming record'):t(' entradas recibidas',' incoming records'))+' → '+jobs.size+t(' tarjeta',' card')),
        control(t('Importar otra copia','Import another copy'),()=>{ copies++; render('copy'); },'copy'));
      if (copies > 1) live.append(el('p','reason r0',t(
        'Duplicado detectado. La demo compara empresa, puesto y descripción normalizados. Si el texto cambia, puede crear otra ficha.',
        'Duplicate found. The demo compares normalized company, title and description. A rewritten posting can create another card.'
      )));
    } else {
      const run = action => { packet = transition(packet, action); render('status'); };
      box.append(el('p','',t(
        'Simulá una aprobación para un puesto de QA. Cambiá el CV después de aprobarlo o probá qué sucede si el envío queda sin respuesta.',
        'Simulate approval for a QA role. Change the résumé after approval or test a missing receipt.'
      )));
      const notes = {
        draft: t('Esperando aprobación.', 'Waiting for approval.'),
        approved: t('Versión aprobada. Podés cambiarla o simular un resultado.', 'Approved. Change the file or simulate an outcome.'),
        changed: t('El archivo cambió. Hace falta una nueva aprobación.', 'The file changed. A new approval is required.'),
        confirmed: t('Comprobante ficticio recibido. El envío queda registrado una vez.', 'Mock receipt received. The submission is recorded once.'),
        review: t('Resultado incierto. El reintento queda bloqueado hasta revisar Enviados.', 'Unknown outcome. Retries are blocked until Sent mail is checked.')
      };
      const status = el('p','reason r'+(['approved','confirmed'].includes(packet.status)?0:1),notes[packet.status]);
      status.tabIndex=-1;
      status.id='guide-status';
      live.append(el('strong','','CV-QA-v'+packet.version+'.pdf'),status);
      const buttons=el('div','choices');
      if(packet.attempts){
        buttons.append(control(t('Reiniciar simulación','Start over'),()=>{packet=initial();render('status');},'restart'));
      }else if(packet.approved===null){
        buttons.append(control(t('Aprobar esta versión','Approve this version'),()=>run('approve'),'approve'));
      }else{
        buttons.append(control(t('Cambiar CV','Change résumé'),()=>run('edit'),'edit'),
          control(t('Con comprobante','With receipt'),()=>run('receipt'),'receipt'),
          control(t('Sin respuesta','No response'),()=>run('missing'),'missing'));
      }
      live.append(buttons);
    }
    box.append(live,el('p','guide-note',t('Ejercicio aislado. No modifica tus tarjetas ni envía correos.','Isolated exercise. No cards are changed and no email is sent.')));
    const nav=el('div','line');
    if(step>0)nav.append(button(t('Anterior','Back'),()=>{step--;render('heading')}));
    nav.append(button(step===2?t('Volver al tablero','Back to board'):t('Siguiente →','Next →'),
      ()=>{if(step===2)close();else{step++;render('heading')}},'primary'));
    box.append(nav);
    const heading=document.getElementById('modal-title');
    heading.tabIndex=-1;
    (document.getElementById('guide-'+focus)||heading).focus({preventScroll:true});
  }
  render('heading');
}
