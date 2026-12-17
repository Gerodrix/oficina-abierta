"""Señales de elegibilidad independientes de las preferencias de la persona."""
import re


NUMBERS={word:i for words in ('cero uno dos tres cuatro cinco seis siete','zero one two three four five six seven') for i,word in enumerate(words.split())}
NUMBERS.update(un=1,una=1)
NUM=r'(?:[0-7]|'+'|'.join(NUMBERS)+r')'
FREQUENCY=re.compile(r'\b('+NUM+r')(?:\s*(?:-|–|a|to)\s*('+NUM+r'))?\s+(?:dias?|days?|visitas?)(?:\s+(?:presencial(?:es)?|en (?:la )?oficina|in (?:the )?office|on[- ]site))?\s+(?:(?:por |a |per |cada |a la |/)(?:semana|week|mes|month)|semanales?|mensuales?|weekly|monthly)\b')
OFFICE=r'\b(?:hibrid[oa]|hybrid|presencial(?:es)?|oficina|office|on[- ]?site|visitas?)\b'
BAN=r'(?:\b(?:prohibid[oa]|no (?:se )?(?:permite|usar|utilizar)|sin (?:uso de )?|do not use|must not use|no use of|no )\b[^.!?]{0,48}\b(?:ia|ai|chatgpt|inteligencia artificial|artificial intelligence)\b|\b(?:ia|ai|chatgpt|inteligencia artificial|artificial intelligence)\b[^.!?]{0,65}\b(?:prohibid[oa]|no (?:se )?permitid[oa]|disqualify|not allowed|not permitted|prohibited|forbidden)\b|\b(?:only my own words|solo (?:tus|sus) propias palabras)\b)'
COUNTRIES=r'(?:chile|peru|colombia|mexico|brasil|brazil|uruguay|espana|spain|estados unidos|ee\.? ?uu\.?|united states|u\.?s\.?a?|canada|uk|united kingdom|india|venezuela|ecuador|portugal|germany|alemania|costa rica)'
GEO=r'\b(?:'+COUNTRIES+r' (?:residents? |candidates? )?only|(?:residencia (?:obligatoria )?en|residir en|must (?:reside|live|be (?:located|based)) in|solo (?:para )?(?:residentes (?:en|de) )?|exclusivo para|only available (?:in|to))\s*(?:the )?'+COUNTRIES+r')\b'


def parse(raw):
    original=' '.join(raw.lower().split())
    text=original.translate(str.maketrans('áéíóúüñ','aeiouun'))
    language_text=re.sub(
        r'\b(?:(?:english|ingles) (?:level |nivel )?c[12] (?:is not required|no es (?:obligatorio|necesario))|'
        r'no se requiere ingles c[12]|no c[12] english required)\b', ' ', text)
    weekly=[]
    monthly=[]
    evidence=[]
    for m in FREQUENCY.finditer(text):
        around=re.split(r'[.!?;]',text[max(0,m.start()-50):m.start()])[-1]+m[0]+re.split(r'[.!?;]',text[m.end():m.end()+42])[0]
        if not (re.search(OFFICE,around) or re.search(r'(?:hybrid|hibrid[oa])[.:] *$',text[max(0,m.start()-16):m.start()])) or re.search(r'(?:remote(?: work)?|(?:trabajo )?remoto|desde casa|work from home)\s*$',text[:m.start()]):
            continue
        n=m[2] or m[1]
        (monthly if re.search('month|mes|mensual',m[0]) else weekly).append(int(n) if n.isdigit() else NUMBERS[n])
        evidence.append(original[m.start():m.end()])
    if re.search(r'presencial(?:idad)? (?:de )?lunes a viernes|five days in (?:the )?office',text):
        weekly.append(5)
    blocked=False
    for sentence in re.split(r'[;!?]|\.(?= |$)',text):
        if re.search(GEO,sentence) and not re.search(r'\bargentina\b|no se requiere|no es necesario|not required',sentence):
            blocked=True
    return dict(semiSenior=bool(re.search(r'\bsemi[- ]senior\b',text)),
                weekly=max(weekly,default=None),monthly=max(monthly,default=None),
                visits=list(dict.fromkeys(evidence))[:4],manualOnly=bool(re.search(BAN,text)),
                foreignOnly=blocked,
                trainee=bool(re.search(r'(?:programa|exclusiv\w*|solo para|unicamente|dirigido a)[^.]{0,130}sin experiencia previa',text)),
                englishAdvanced=bool(re.search(r'\b(?:full english fluency|english fluency required|fluent (?:in )?english|english (?:level )?c[12]|c[12] english|ingles (?:avanzado|c[12]))\b',language_text)),
                saas=bool(re.search(r'(?:real |prior )?saas support experience',text)))
