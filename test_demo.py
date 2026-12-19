import unittest
from app import Desk, classify

# Avisos sintéticos. Prioridad prevista para Argentina, B2 y un día en oficina.
CASES = [
    ('Remoto desde Argentina.',0),
    ('Remote worldwide.',0),
    ('Trabajo híbrido. Tres días presenciales por semana.',2),
    ('Hybrid three days a week in office.',2),
    ('Hybrid one day per week.',0),
    ('Un día presencial a la semana.',0),
    ('Híbrido de dos a cuatro días por semana.',2),
    ('Remote three days a week, office two days per week.',2),
    ('Dos visitas mensuales a la oficina.',1),
    ('Híbrido, frecuencia a confirmar.',1),
    ('Help desk con Excel.',1),
    ('Presencial de lunes a viernes.',2),
    ('Remote. US residents only.',2),
    ('Remote. Must be based in Canada.',2),
    ('Remoto. Residir en Chile.',2),
    ('Remoto. No se requiere residencia en Chile.',0),
    ('Remote. Must be based in Argentina.',0),
    ('Remote. Full English fluency required.',1),
    ('Remoto. Inglés C1.',1),
    ('Remote. English B2.',0),
    ('Remote. English C1 is not required.',0),
    ('Remote. Semi Senior.',1),
    ('Remote. Real SaaS support experience.',1),
    ('Remote. Do not use AI for this application.',1),
    ('Trabajo remoto. Prohibido utilizar IA.',1),
    ('Remote. Familiarity with AI tools is welcome.',0),
    ('Fully remote. No office visits required.',0),
    ('Remoto. Dos días en oficina por semana.',2),
    ('Hybrid. Four days per month in office.',1),
    ('Remote. Hybrid three days a week in office. Full English fluency required.',2),
]


class Demo(unittest.TestCase):
    def setUp(self):
        self.desk=Desk()
        self.addCleanup(self.desk.db.close)

    def test_sample(self):
        for text,expected in CASES:
            with self.subTest(text=text):
                self.assertEqual(classify(text,1)['rank'],expected)

    def test_priorities(self):
        first=self.desk.action('/limit',{'days':3})['jobs'][0]
        self.assertEqual(first['rank'],1)
        self.assertEqual(first['days'],3)
        self.assertIn('three days a week',[x[3] for x in first['reasons']])
        self.assertEqual(classify('Híbrido con dos visitas mensuales.',0)['rank'],2)

    def test_duplicate_reset(self):
        payload=dict(company='Example',title='QA',body='Fully remote')
        self.assertFalse(self.desk.action('/add',payload)['duplicate'])
        payload['body']='  FULLY    remote '
        data=self.desk.action('/add',payload)
        self.assertTrue(data['duplicate'])
        self.assertEqual(len(data['jobs']),7)
        self.assertEqual(len(self.desk.action('/reset',{})['jobs']),6)
        self.assertEqual(self.desk.db.execute('PRAGMA integrity_check').fetchone()[0],'ok')

    def test_input(self):
        for n in (None,False,1.5,-1,6,'3'):
            with self.assertRaises(ValueError):
                self.desk.action('/limit',dict(days=n))
        for v in ('   ','a'*8001,None):
            with self.assertRaises(ValueError):
                self.desk.action('/add',dict(company='A',title='B',body=v))

    def test_manual(self):
        self.assertTrue(classify('No se permite usar ChatGPT.',3)['manual'])

    def test_isolation(self):
        self.desk.action('/limit',dict(days=5))
        second=Desk()
        self.addCleanup(second.db.close)
        self.assertEqual(second.action('/state',{})['limit'],1)

    def test_negated_language(self):
        for text in ['Inglés C1 no es obligatorio','No se requiere inglés C1','No C1 English required']:
            self.assertEqual(classify('Remoto. '+text,1)['rank'],0)
        self.assertEqual(classify('Remote. English C1 is not required. English fluency required.',1)['rank'],1)

class Personal(unittest.TestCase):
    def test_reopen(self):
        import tempfile
        from pathlib import Path
        with tempfile.TemporaryDirectory() as root:
            path=Path(root)/'jobs.sqlite3'
            desk=Desk(path)
            self.assertEqual(desk.action('/state',{})['jobs'],[])
            desk.action('/add',dict(company='Acme',title='QA',body='Remote'))
            with self.assertRaises(ValueError):
                desk.action('/stage',dict(id=1,stage='Enviada'))
            desk.action('/stage',dict(id=1,stage='Enviada',note='Recibo de ejemplo'))
            desk.action('/limit',dict(days=3))
            desk.db.close()
            desk=Desk(path)
            self.addCleanup(desk.db.close)
            with self.assertRaises(ValueError):
                desk.action('/reset',{})
            data=desk.action('/state',{})
            self.assertEqual(data['limit'],3)
            self.assertEqual(data['jobs'][0]['note'],'Recibo de ejemplo')
            self.assertEqual(data['jobs'][0]['stage'],'Enviada')
