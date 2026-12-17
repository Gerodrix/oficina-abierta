"""Demo local. Cada arranque crea una base independiente en memoria."""
import hashlib
import json
import re
import sqlite3
from http.server import BaseHTTPRequestHandler, HTTPServer
from pathlib import Path
from urllib.parse import urlsplit

import conditions

STATIC = Path(__file__).parent / 'static'
EXAMPLES = [
    ('Norte', 'Soporte de aplicaciones', 'Remote position in Buenos Aires. Hybrid three days a week in office. Full English fluency required. You will troubleshoot API integrations and answer customer tickets.'),
    ('Solana', 'QA manual junior', 'Trabajo remoto desde Argentina. Pruebas manuales de aplicaciones web, diseño de casos de prueba, documentación en Excel y seguimiento de errores.'),
    ('Forma', 'Analista de soporte', 'Trabajo híbrido en Buenos Aires. Dos días presenciales por semana. Atención de tickets y consultas SQL.'),
    ('Polar', 'IT Help Desk', 'Remote technical support. Must be based in the United States. Help customers resolve network issues.'),
    ('Luma', 'Software Tester', 'Remote across Latin America. Manual testing of REST APIs. Write test cases in English. Do not use AI for this application.'),
    ('Cauce', 'Mesa de ayuda', 'Atención de usuarios en Buenos Aires. Modalidad híbrida con dos visitas mensuales a la oficina. Registro de incidentes en el sistema de tickets.')
]


def classify(body, limit):
    data = conditions.parse(body)
    days = data['weekly']
    hybrid = re.search(r'\b(h[ií]brid[oa]|hybrid|presencial|on.site)\b', body, re.I)
    remote = re.search(r'\b(remot[oea]|teletrabajo)\b', body, re.I)
    rank, reasons = 0, []

    def issue(level, label, explanation, evidence=''):
        nonlocal rank
        rank = max(rank, level)
        reasons.append([level, label, explanation, evidence])

    if days is not None:
        over = days > limit
        issue(2 if over else 0, 'Asistencia semanal',
              f'Pide {days} días. Tu máximo es {limit}.' if over else f'{days} días en oficina, dentro de tu límite.',
              next((x for x in data['visits'] if not re.search('month|mes|mensual', x)), ''))
        mode = 'Híbrido' if days else 'Remoto'
        if remote and days:
            issue(1, 'Modalidad contradictoria', 'El anuncio menciona trabajo remoto y también exige asistencia.', remote[0])
    elif data['monthly'] or hybrid:
        mode = 'Híbrido' if data['monthly'] or re.search('h[ií]brid|hybrid',body,re.I) else 'Presencial'
        issue(1 if limit else 2, 'Frecuencia por confirmar', 'Preguntá cómo se distribuyen las visitas por semana.',
              next(iter(data['visits']), hybrid[0] if hybrid else ''))
    elif remote:
        mode = 'Remoto'
        issue(0, 'Modalidad remota', 'No se detectaron visitas obligatorias.', remote[0])
    else:
        mode = 'Sin definir'
        issue(1, 'Modalidad sin informar', 'Confirmá si hace falta ir a la oficina.')
    if data['foreignOnly']:
        issue(2,'Residencia incompatible','El perfil de ejemplo reside en Argentina.', next((s for s in re.split(r'[.!?]',body) if conditions.parse(s)['foreignOnly']), '').strip())
    if data['englishAdvanced']:
        issue(1,'Inglés avanzado','El perfil acredita B2. Consultá si aceptan una evaluación.',next((s.strip() for s in re.split(r'[.!?]',body) if conditions.parse(s)['englishAdvanced']), ''))
    if data['manualOnly']:
        issue(1,'Postulación manual','El aviso restringe el uso de IA. Prepará la candidatura personalmente.')
    if data['semiSenior'] or data['saas']:
        issue(1,'Experiencia por verificar','Revisá el nivel o la experiencia en soporte SaaS.')
    return dict(rank=rank, reasons=reasons, days=days, mode=mode, manual=data['manualOnly'])


class Desk:
    def __init__(self):
        self.db = sqlite3.connect(':memory:')
        self.db.executescript("""
        PRAGMA user_version=1;
        CREATE TABLE jobs(id INTEGER PRIMARY KEY, company TEXT, title TEXT, body TEXT, fingerprint TEXT UNIQUE);
        CREATE TABLE settings(id INTEGER PRIMARY KEY CHECK(id=1), days INTEGER CHECK(days BETWEEN 0 AND 5));
        """)
        self.reset()

    def reset(self):
        with self.db:
            self.db.execute('DELETE FROM jobs')
            self.db.execute('INSERT OR REPLACE INTO settings VALUES(1,1)')
            for example in EXAMPLES:
                self.add(*example)

    def add(self, company, title, body):
        if not all(isinstance(x,str) and 0<len(x.strip())<=n for x,n in zip((company,title,body),(65,100,8000))):
            raise ValueError('Revisá los tres campos y su extensión.')
        key = hashlib.sha256(' '.join(' '.join(x.split()).casefold() for x in (company,title,body)).encode()).hexdigest()
        before = self.db.execute('SELECT id FROM jobs WHERE fingerprint=?',(key,)).fetchone()
        if before:
            return before[0], True
        if self.db.execute('SELECT count(*) FROM jobs').fetchone()[0]>=50:
            raise ValueError('Límite de la demo alcanzado. Restablecé los ejemplos.')
        cur = self.db.execute('INSERT INTO jobs(company,title,body,fingerprint) VALUES(?,?,?,?)',(company.strip(),title.strip(),body.strip(),key))
        return cur.lastrowid, False

    def action(self, path, payload):
        focus, duplicate = None, False
        with self.db:
            if path=='/reset':
                self.reset()
                focus=1
            elif path=='/limit':
                n=payload.get('days')
                if type(n)!=int or not 0<=n<=5:
                    raise ValueError('Elegí de 0 a 5 días.')
                self.db.execute('UPDATE settings SET days=?',(n,))
            elif path=='/add':
                focus, duplicate=self.add(*(payload.get(k) for k in ('company','title','body')))
            elif path!='/state':
                raise ValueError('Acción desconocida.')
        limit=self.db.execute('SELECT days FROM settings').fetchone()[0]
        return dict(limit=limit,focus=focus,duplicate=duplicate,jobs=[
            dict(id=i,company=c,title=t,body=b,**classify(b,limit))
            for i,c,t,b in self.db.execute('SELECT id,company,title,body FROM jobs ORDER BY id')])


class Handler(BaseHTTPRequestHandler):
    def reply(self, status, body, mime='application/json'):
        if not isinstance(body,bytes):
            body=json.dumps(body).encode()
        self.send_response(status)
        self.send_header('Content-Type',mime+'; charset=utf-8')
        self.send_header('Content-Length',str(len(body)))
        self.send_header('Cache-Control','no-store')
        self.send_header('X-Content-Type-Options','nosniff')
        self.send_header('Content-Security-Policy',"default-src 'self'; frame-ancestors 'none'; base-uri 'none'; form-action 'self'")
        self.end_headers()
        self.wfile.write(body)

    def allowed(self):
        return self.headers.get('Host')==f'127.0.0.1:{self.server.server_port}'

    def do_GET(self):
        if not self.allowed():
            return self.reply(403,{})
        path=urlsplit(self.path).path
        if path=='/state':
            return self.reply(200,self.server.desk.action(path,{}))
        assets={'/':('index.html','text/html'),'/style.css':('style.css','text/css'),'/app.js':('app.js','text/javascript')}
        if path not in assets:
            return self.reply(404,{})
        name,mime=assets[path]
        self.reply(200,(STATIC/name).read_bytes(),mime)

    def do_POST(self):
        if not self.allowed() or self.headers.get('Origin')!='http://'+self.headers['Host'] or self.headers.get_content_type()!='application/json':
            return self.reply(403,{})
        try:
            size=int(self.headers.get('Content-Length','0'))
            if not 0<size<=40000:
                raise ValueError('Tamaño incorrecto.')
            payload=json.loads(self.rfile.read(size))
            if not isinstance(payload,dict):
                raise ValueError('Formato incorrecto.')
            self.reply(200,self.server.desk.action(self.path,payload))
        except ValueError as e:
            self.reply(400,dict(error=str(e)))

    def log_message(self,*args):
        pass


if __name__=='__main__':
    with HTTPServer(('127.0.0.1',4337),Handler) as server:
        server.desk=Desk()
        print('Oficina abierta · http://127.0.0.1:4337/',flush=True)
        server.serve_forever()
