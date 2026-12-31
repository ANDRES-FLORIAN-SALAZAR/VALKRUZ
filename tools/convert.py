# Convierte Biblias USFX (eBible / open-bibles) a los archivos de la app.
# Uso: python3 convert.py carpeta_open-bibles ../app/assets
import sys, re, json, xml.etree.ElementTree as ET
ES = """Génesis|Éxodo|Levítico|Números|Deuteronomio|Josué|Jueces|Rut|1 Samuel|2 Samuel|1 Reyes|2 Reyes|1 Crónicas|2 Crónicas|Esdras|Nehemías|Ester|Job|Salmos|Proverbios|Eclesiastés|Cantares|Isaías|Jeremías|Lamentaciones|Ezequiel|Daniel|Oseas|Joel|Amós|Abdías|Jonás|Miqueas|Nahúm|Habacuc|Sofonías|Hageo|Zacarías|Malaquías|Mateo|Marcos|Lucas|Juan|Hechos|Romanos|1 Corintios|2 Corintios|Gálatas|Efesios|Filipenses|Colosenses|1 Tesalonicenses|2 Tesalonicenses|1 Timoteo|2 Timoteo|Tito|Filemón|Hebreos|Santiago|1 Pedro|2 Pedro|1 Juan|2 Juan|3 Juan|Judas|Apocalipsis"""
EN = """Genesis|Exodus|Leviticus|Numbers|Deuteronomy|Joshua|Judges|Ruth|1 Samuel|2 Samuel|1 Kings|2 Kings|1 Chronicles|2 Chronicles|Ezra|Nehemiah|Esther|Job|Psalms|Proverbs|Ecclesiastes|Song of Songs|Isaiah|Jeremiah|Lamentations|Ezekiel|Daniel|Hosea|Joel|Amos|Obadiah|Jonah|Micah|Nahum|Habakkuk|Zephaniah|Haggai|Zechariah|Malachi|Matthew|Mark|Luke|John|Acts|Romans|1 Corinthians|2 Corinthians|Galatians|Ephesians|Philippians|Colossians|1 Thessalonians|2 Thessalonians|1 Timothy|2 Timothy|Titus|Philemon|Hebrews|James|1 Peter|2 Peter|1 John|2 John|3 John|Jude|Revelation"""
PT = """Gênesis|Êxodo|Levítico|Números|Deuteronômio|Josué|Juízes|Rute|1 Samuel|2 Samuel|1 Reis|2 Reis|1 Crônicas|2 Crônicas|Esdras|Neemias|Ester|Jó|Salmos|Provérbios|Eclesiastes|Cânticos|Isaías|Jeremias|Lamentações|Ezequiel|Daniel|Oseias|Joel|Amós|Obadias|Jonas|Miqueias|Naum|Habacuque|Sofonias|Ageu|Zacarias|Malaquias|Mateus|Marcos|Lucas|João|Atos|Romanos|1 Coríntios|2 Coríntios|Gálatas|Efésios|Filipenses|Colossenses|1 Tessalonicenses|2 Tessalonicenses|1 Timóteo|2 Timóteo|Tito|Filemom|Hebreus|Tiago|1 Pedro|2 Pedro|1 João|2 João|3 João|Judas|Apocalipse"""
IDS = "GEN EXO LEV NUM DEU JOS JDG RUT 1SA 2SA 1KI 2KI 1CH 2CH EZR NEH EST JOB PSA PRO ECC SNG ISA JER LAM EZK DAN HOS JOL AMO OBA JON MIC NAM HAB ZEP HAG ZEC MAL MAT MRK LUK JHN ACT ROM 1CO 2CO GAL EPH PHP COL 1TH 2TH 1TI 2TI TIT PHM HEB JAS 1PE 2PE 1JN 2JN 3JN JUD REV".split()
SKIP = {'f','x','fe','h','toc','s','mt','id','rem','ide'}
def walk(e, st):
    tag = e.tag
    if tag == 'c': st['c'].append([]); st['on'] = False
    elif tag == 'v': st['c'][-1].append(''); st['on'] = True
    elif tag == 've': st['on'] = False
    if tag not in SKIP and e.get('sfm') != 'mt':
        if st['on'] and e.text and tag not in ('v','c'): st['c'][-1][-1] += e.text
        for k in e: walk(k, st)
    if st['on'] and e.tail: st['c'][-1][-1] += e.tail
for lang, f, names in [('es','spa-rv1909',ES),('en','eng-web',EN),('pt','por-blivre',PT)]:
    found = {}
    for b in ET.parse('%s/%s.usfx.xml' % (sys.argv[1], f)).getroot().findall('book'):
        st = {'c': [], 'on': False}
        for k in b: walk(k, st)
        found[b.get('id')] = [[re.sub(r'\s+', ' ', v).strip() for v in ch] for ch in st['c']]
    books = [found[i] for i in IDS]
    import os; os.makedirs('%s/b/%s' % (sys.argv[2], lang), exist_ok=True)
    for i, ch in enumerate(books):
        open('%s/b/%s/%d.js' % (sys.argv[2], lang, i), 'w').write('BIBLE[%d]=%s;' % (i, json.dumps(ch, ensure_ascii=False, separators=(',', ':'))))
    meta = [[n, [len(c) for c in ch]] for n, ch in zip(names.split('|'), books)]
    open('%s/meta_%s.js' % (sys.argv[2], lang), 'w').write('METAS.%s=%s;' % (lang, json.dumps(meta, ensure_ascii=False, separators=(',', ':'))))
    print(lang, len(books), sum(len(b) for b in books), sum(len(c) for b in books for c in b), 'vacios', sum(not v for b in books for c in b for v in c))
