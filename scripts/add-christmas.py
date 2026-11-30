from pathlib import Path
import re, json, shutil, html, urllib.parse
from PIL import Image, ImageOps

root=Path('.')
origin='https://www.foreverypath.com/'
slug='karacsonyi-tortenetek'
old='mesek-a-vilag-korul'
image='assets/karacsonyi-borito.webp'
og=origin+'assets/fep-collection-concept.webp'
screens=list(root.glob('K*22.46.58.png'))
assert len(screens)==1, screens
im=Image.open(screens[0]).convert('RGB')
# Keep the original symbol, trim only the surrounding blank screenshot margin.
im=im.crop((10,25,88,103))
im=ImageOps.contain(im,(192,192),Image.Resampling.LANCZOS)
im.save('assets/favicon.png')
im.save('favicon.ico',sizes=[(16,16),(32,32),(48,48)])
cover=Image.open('karacsonyi-borito.png').convert('RGB')
cover.thumbnail((1000,1500),Image.Resampling.LANCZOS)
cover.save(image,'WEBP',quality=88)
w,h=cover.size
data={
'en':{
'title':'Karácsonyi történetek – Christmas Stories with Colouring Pages',
'lede':'Seven countries, seven stories, and time to read together.',
'desc':'A Hungarian A4 Christmas anthology with seven classic stories and legends and seven colouring pages, compiled and edited by Sajbán-Frőhner Alexandra. For older children, teenagers and adults.',
'note':'Original cover taken from the supplied PDF; not a photograph of a manufactured book.',
'eyebrow':'Christmas anthology · Hungarian edition',
'facts':['64 pages','A4','7 stories · 7 colouring pages'],
'sections':[('Who is it for?','Older children, teenagers, adults and families reading together. Some stories address loss, poverty and death; adults should preview them before reading with younger children.'),('What is inside?','Seven literary stories and folk legends from Denmark, Sweden, Iceland, Serbia, Canada, Spain and Brazil, with seven colouring illustrations.'),('How to use it','Read one story together, discuss its characters and choices, then colour the accompanying illustration at your own pace.')],
'story':'Christmas beyond the gifts',
'paragraphs':['The Christmas volume of Mesék a világ körül brings together stories about courage, compassion, generosity and appreciating what we already have. The collection makes room for joy as well as difficult experiences.','The seven selections are The Fir Tree (Hans Christian Andersen, Denmark), The Holy Night (Selma Lagerlöf, Sweden), The Night Troll (Icelandic legend), Saint Sava and the Poor Man (Serbian legend), Christmas at Red Butte (Lucy Maud Montgomery, Canada), Master Pérez the Organist (Gustavo Adolfo Bécquer, Spain), and The Christmas Shoe (Coelho Neto, Brazil). English titles here are descriptive translations; the publication itself is Hungarian.','Seven colouring illustrations invite readers to revisit the stories creatively. The book is compiled and edited by Sajbán-Frőhner Alexandra.'],
'rights':'Availability, publication rights and fulfilment terms must be confirmed individually. No physical stock or separate professional approval is claimed.',
'alt':'Illustrative preview of the For Every Path collection',
'related':'Related publications',
'card':'Seven Christmas stories from seven countries, with seven colouring pages.',
'need':'When you want a meaningful family reading moment during the holidays.',
'answer':'Seven stories and colouring pages offer a starting point for conversation.'
},
'hu':{
'title':'Karácsonyi történetek – Színezhető oldalakkal',
'lede':'Hét ország, hét történet, közös ünnepi pillanatok.',
'desc':'Hét klasszikus karácsonyi történet és népmonda, hét színezhető oldallal, 64 oldalas magyar A4-es kötetben. Összeállította és szerkesztette Sajbán-Frőhner Alexandra.',
'note':'Az átadott PDF eredeti borítója, nem a legyártott könyv termékfotója.',
'eyebrow':'Karácsonyi válogatás · magyar kiadvány',
'facts':['64 oldal','A4','7 történet · 7 színező'],
'sections':[('Kinek szól?','Nagyobb gyermekeknek, kamaszoknak, felnőtteknek és együtt olvasó családoknak. A veszteség, szegénység és halál témái miatt kisebb gyermekeknél előzetes felnőtt átolvasás ajánlott.'),('Mi van benne?','Hét irodalmi történet és népmonda Dániából, Svédországból, Izlandról, Szerbiából, Kanadából, Spanyolországból és Brazíliából, hét színezhető illusztrációval.'),('Hogyan használjátok?','Olvassatok el együtt egy történetet, beszéljétek meg a szereplők döntéseit, majd színezzétek ki a kapcsolódó illusztrációt.')],
'story':'Karácsony az ajándékokon túl',
'paragraphs':['A Mesék a világ körül karácsonyi kötete a bátorságról, az együttérzésről, az önzetlenségről és arról mesél, hogyan értékeljük azt, amink van. Az öröm mellett a nehéz élethelyzeteknek is helyet ad.','A kötet történetei: A fenyőfa (Hans Christian Andersen, Dánia); A szent éjszaka (Selma Lagerlöf, Svédország); Az éjszakai troll (izlandi népmonda); Szent Száva és a szegény ember (szerb népmonda); Karácsony Red Butte-ban (Lucy Maud Montgomery, Kanada); Pérez mester, az orgonista (Gustavo Adolfo Bécquer, Spanyolország); A karácsonyi cipő (Coelho Neto, Brazília).','A hét színezhető illusztráció lehetőséget ad a történetek kreatív feldolgozására. Összeállította és szerkesztette Sajbán-Frőhner Alexandra.'],
'rights':'A kiadvány elérhetőségét, felhasználási jogait és teljesítési feltételeit egyedileg kell egyeztetni. Fizikai készletet vagy külön szakmai jóváhagyást nem állítunk.',
'alt':'A For Every Path kiadványainak illusztratív csoportképe',
'related':'Kapcsolódó kiadványok',
'card':'Hét ország karácsonyi története, hét színezhető illusztrációval.',
'need':'Amikor az ünnepi rohanásban szeretnétek időt találni a közös olvasásra.',
'answer':'Hét történet és hét színező ad kiindulópontot a beszélgetésekhez.'
},
'de':{
'title':'Karácsonyi történetek – Weihnachtsgeschichten mit Ausmalbildern',
'lede':'Sieben Länder, sieben Geschichten, gemeinsame Lesezeit.',
'desc':'Ungarische Weihnachtsanthologie im A4-Format mit 64 Seiten, sieben klassischen Geschichten und Sagen sowie sieben Ausmalbildern, zusammengestellt und redigiert von Sajbán-Frőhner Alexandra.',
'note':'Originalcover aus dem bereitgestellten PDF, kein Foto eines fertig hergestellten Buches.',
'eyebrow':'Weihnachtsanthologie · ungarische Ausgabe',
'facts':['64 Seiten','A4','7 Geschichten · 7 Ausmalbilder'],
'sections':[('Für wen?','Für ältere Kinder, Jugendliche, Erwachsene und gemeinsam lesende Familien. Verlust, Armut und Tod kommen zur Sprache; Erwachsene sollten die Geschichten für jüngere Kinder vorab lesen.'),('Was ist enthalten?','Sieben literarische Geschichten und Volkssagen aus Dänemark, Schweden, Island, Serbien, Kanada, Spanien und Brasilien sowie sieben Ausmalbilder.'),('So könnt ihr es nutzen','Lest gemeinsam eine Geschichte, sprecht über die Entscheidungen der Figuren und gestaltet danach das passende Ausmalbild.')],
'story':'Weihnachten jenseits der Geschenke',
'paragraphs':['Der Weihnachtsband der Reihe Mesék a világ körül erzählt von Mut, Mitgefühl, Selbstlosigkeit und der Wertschätzung dessen, was wir haben. Neben Freude finden auch schwierige Erfahrungen ihren Platz.','Die sieben Geschichten: Der Tannenbaum (Hans Christian Andersen, Dänemark), Die heilige Nacht (Selma Lagerlöf, Schweden), Der nächtliche Troll (isländische Sage), Der heilige Sava und der arme Mann (serbische Sage), Weihnachten in Red Butte (Lucy Maud Montgomery, Kanada), Meister Pérez, der Organist (Gustavo Adolfo Bécquer, Spanien), und Der Weihnachtsschuh (Coelho Neto, Brasilien). Die deutschen Titel dienen der Orientierung; das Buch ist auf Ungarisch.','Sieben Ausmalbilder ermöglichen eine kreative Auseinandersetzung mit den Geschichten. Zusammenstellung und Redaktion: Sajbán-Frőhner Alexandra.'],
'rights':'Verfügbarkeit, Nutzungsrechte und Lieferbedingungen sind individuell zu klären. Ein physischer Lagerbestand oder eine gesonderte fachliche Freigabe wird nicht behauptet.',
'alt':'Illustrative Ansicht der For Every Path Kollektion',
'related':'Passende Publikationen',
'card':'Sieben Weihnachtsgeschichten aus sieben Ländern mit sieben Ausmalbildern.',
'need':'Wenn ihr in der Weihnachtszeit einen Moment zum gemeinsamen Lesen sucht.',
'answer':'Sieben Geschichten und Ausmalbilder bieten einen Ausgangspunkt für Gespräche.'
},
'fr':{
'title':'Karácsonyi történetek – Histoires de Noël à lire et à colorier',
'lede':'Sept pays, sept histoires, un moment de lecture partagé.',
'desc':'Anthologie de Noël en hongrois au format A4, 64 pages, sept récits et légendes classiques et sept coloriages, réunis et édités par Sajbán-Frőhner Alexandra.',
'note':'Couverture originale extraite du PDF fourni, non photographie d’un livre fabriqué.',
'eyebrow':'Anthologie de Noël · édition hongroise',
'facts':['64 pages','A4','7 récits · 7 coloriages'],
'sections':[('Pour qui ?','Pour les grands enfants, les adolescents, les adultes et les familles. Certains récits abordent la perte, la pauvreté et la mort ; une lecture préalable par un adulte est recommandée pour les plus jeunes.'),('Que contient-il ?','Sept récits littéraires et légendes du Danemark, de Suède, d’Islande, de Serbie, du Canada, d’Espagne et du Brésil, accompagnés de sept coloriages.'),('Comment le lire ?','Lisez un récit ensemble, discutez des choix des personnages puis coloriez l’illustration correspondante à votre rythme.')],
'story':'Noël au-delà des cadeaux',
'paragraphs':['Le volume de Noël de la série Mesék a világ körül évoque le courage, la compassion, la générosité et la gratitude pour ce que nous avons. Il fait place à la joie comme aux expériences difficiles.','Les sept récits sont Le Sapin (Hans Christian Andersen, Danemark), La Nuit sainte (Selma Lagerlöf, Suède), Le Troll nocturne (légende islandaise), Saint Sava et le pauvre homme (légende serbe), Noël à Red Butte (Lucy Maud Montgomery, Canada), Maître Pérez, l’organiste (Gustavo Adolfo Bécquer, Espagne), et Le Soulier de Noël (Coelho Neto, Brésil). Les titres français sont donnés à titre indicatif ; le livre est en hongrois.','Sept illustrations à colorier prolongent la lecture de manière créative. Sélection et édition : Sajbán-Frőhner Alexandra.'],
'rights':'La disponibilité, les droits de publication et les conditions de livraison doivent être confirmés individuellement. Aucun stock physique ni validation professionnelle distincte ne sont affirmés.',
'alt':'Présentation illustrative de la collection For Every Path',
'related':'Publications associées',
'card':'Sept histoires de Noël de sept pays, avec sept coloriages.',
'need':'Lorsque vous cherchez un moment de lecture en famille pendant les fêtes.',
'answer':'Sept récits et sept coloriages invitent à la conversation.'
}}
def read(p): return Path(p).read_text(encoding='utf-8')
def write(p,s): Path(p).write_text(s,encoding='utf-8')
def sub(pat,repl,s):
    t,n=re.subn(pat,lambda m:repl,s,count=1,flags=re.S)
    assert n,(pat,s[:100])
    return t
def meta(s,prop,val):
    return re.sub(r'(<meta\s+(?:name|property)="'+re.escape(prop)+r'"\s+content=")[^"]*(")',lambda m:m[1]+html.escape(val,quote=True)+m[2],s)
def url(lang):
    return origin+('' if lang=='en' else lang+'/')+'products/'+slug+'.html'
def mail_replace(s,title):
    for old_title in ['Mesék a világ körül']:
        s=s.replace(urllib.parse.quote(old_title,safe=''),urllib.parse.quote(title,safe=''))
    return s
for lang,d in data.items():
    prefix='' if lang=='en' else lang+'/'
    rel='../' if lang=='en' else '../../'
    p=prefix+'products/'+old+'.html'
    t=read(p)
    main=t[t.index('<main'):t.index('<section class="fep-availability')]
    s=t.replace(old+'.html',slug+'.html')
    s=s.replace('data-product="'+old+'"','data-product="'+slug+'"').replace('story-'+old,'story-'+slug)
    s=s.replace('fep-mesek-vilag-korul-concept.svg','karacsonyi-borito.webp')
    s=s.replace('width="840" height="1050"',f'width="{w}" height="{h}"')
    s=mail_replace(s,'Karácsonyi történetek – Színezhető oldalakkal')
    s=s.replace('Mesék a világ körül',d['title'])
    s=meta(s,'description',d['desc']);s=meta(s,'og:description',d['desc'])
    s=sub(r'<p class="fep-photo-note">.*?</p>',f'<p class="fep-photo-note">{d["note"]}</p>',s)
    s=sub(r'(<img class="fep-diofa-image"[^>]* alt=")[^"]*"',lambda:None if False else '',s) if False else s
    s=re.sub(r'(<img class="fep-diofa-image"[^>]* alt=")[^"]*"',lambda m:m[1]+html.escape(d['title']+' – '+d['note'],quote=True)+'"',s,count=1)
    s=sub(r'(<p class="eyebrow">[^<]*</p>)(?=<p class="fep-preorder-badge">)',f'<p class="eyebrow">{d["eyebrow"]}</p>',s)
    s=sub(r'<p class="fep-lede">.*?</p>',f'<p class="fep-lede">{d["lede"]}</p>',s)
    s=sub(r'<p class="fep-diofa-description">.*?</p>',f'<p class="fep-diofa-description">{d["desc"]}</p>',s)
    s=sub(r'<ul class="fep-diofa-facts">.*?</ul>','<ul class="fep-diofa-facts">'+''.join('<li>'+x+'</li>' for x in d['facts'])+'</ul>',s)
    s=sub(r'<div class="fep-detail-list">.*?</div>','<div class="fep-detail-list">'+''.join(f'<section><h2>{a}</h2><p>{b}</p></section>' for a,b in d['sections'])+'</div>',s)
    icon='<span class="fep-vector-icon" aria-hidden="true"><svg viewBox="0 0 20 20" focusable="false"><path d="M4 16 16 4M7 4h9v9"/></svg></span>'
    related=f'<section class="fep-diofa-pair"><h2>{d["related"]}</h2><p><a class="fep-arrow-link" href="{origin+prefix}products/{old}.html">Mesék a világ körül {icon}</a></p><p><a class="fep-arrow-link" href="{origin+prefix}products/{old}-szinezo.html">Mesék a világ körül – 42 színező {icon}</a></p></section>'
    s=sub(r'<section class="fep-diofa-pair">.*?</section>',related,s)
    s=re.sub(r'(<div class="fep-story-heading">.*?<div><p class="eyebrow">).*?(</p><h2[^>]*>).*?(</h2><p class="fep-story-lead">).*?(</p>)',lambda m:m[1]+d['lede']+m[2]+d['story']+m[3]+d['desc']+m[4],s,count=1,flags=re.S)
    s=re.sub(r'(<article class="fep-story-need">.*?<h3>.*?</h3><p>).*?(</p>)',lambda m:m[1]+d['need']+m[2],s,count=1,flags=re.S)
    s=re.sub(r'(<article class="fep-story-answer">.*?<h3>.*?</h3><p>).*?(</p>)',lambda m:m[1]+d['answer']+m[2],s,count=1,flags=re.S)
    s=sub(r'<div class="fep-story-copy">.*?</div>','<div class="fep-story-copy">'+''.join('<p>'+x+'</p>' for x in d['paragraphs'])+'</div>',s)
    s=re.sub(r'(<aside class="fep-story-facts".*?<ul>).*?(</ul>).*?(</aside>)',lambda m:m[1]+''.join('<li><strong>'+x+'</strong></li>' for x in d['facts'])+m[2]+m[3],s,count=1,flags=re.S)
    s=sub(r'<p class="fep-preorder-rights">.*?</p>',f'<p class="fep-preorder-rights">{d["rights"]}</p>',s)
    def schema(m):
        j=json.loads(m[1])
        for node in j['@graph']:
            if node['@type']=='Product':
                node.update(name=d['title'],description=d['desc'],image=origin+image,category='Christmas anthology')
                node['additionalProperty']=[{'@type':'PropertyValue','name':'Language of print source','value':'Hungarian'},{'@type':'PropertyValue','name':'Production status','value':'A4 print PDF provided; physical stock not verified'},{'@type':'PropertyValue','name':'Image provenance','value':'Original PDF cover, not a product photograph'}]
            if node['@type']=='Book':
                node.update(name=d['title'],numberOfPages=64,inLanguage='hu',editor={'@id':origin+'#creator'},image=origin+image)
                node.pop('dateCreated',None)
        return '<script type="application/ld+json">'+json.dumps(j,ensure_ascii=False,separators=(',',':'))+'</script>'
    s=re.sub(r'<script type="application/ld\+json">(.*?)</script>',schema,s,count=1,flags=re.S)
    write(prefix+'products/'+slug+'.html',s)
    # Copy the existing story card and preserve all locale-specific preorder controls.
    cp=prefix+'catalog/index.html'; c=read(cp)
    cards=re.findall(r'<article class="fep-card">.*?</article>',c,re.S)
    card=next(x for x in cards if '/products/'+old+'.html' in x)
    card=mail_replace(card,'Karácsonyi történetek – Színezhető oldalakkal').replace(old+'.html',slug+'.html').replace('fep-mesek-vilag-korul-concept.svg','karacsonyi-borito.webp').replace('Mesék a világ körül',d['title']).replace('width="840" height="1050"',f'width="{w}" height="{h}"')
    card=re.sub(r'(<img[^>]* alt=")[^"]*"',lambda m:m[1]+html.escape(d['title']+' – '+d['note'],quote=True)+'"',card,count=1)
    card=re.sub(r'(<h4>.*?</h4>)<p>.*?</p>',lambda m:m[1]+'<p>'+d['card']+'</p>',card,count=1,flags=re.S)
    card=re.sub(r'(<div class="fep-card-editorial"><p>).*?(</p><ul[^>]*>).*?(</ul>)',lambda m:m[1]+d['desc']+m[2]+''.join('<li>'+x+'</li>' for x in d['facts'])+m[3],card,count=1,flags=re.S)
    card=sub(r'<p class="fep-concept-card-note">.*?</p>',f'<p class="fep-concept-card-note">{d["note"]}</p>',card)
    original=next(x for x in cards if '/products/'+old+'.html' in x)
    c=c.replace(original,original+card,1);write(cp,c)
    # reciprocal link from both series publications
    for other in [old,old+'-szinezo']:
        op=prefix+'products/'+other+'.html';os=read(op)
        if slug+'.html' not in os:
            link=f'<p><a class="fep-arrow-link" href="{url(lang)}">{d["title"]} {icon}</a></p>'
            os=os.replace('</section></div></div></section><section class="fep-product-story',link+'</section></div></div></section><section class="fep-product-story',1)
            write(op,os)
c=json.loads(read('catalog.json'))
assert len(c['products'])==9
c['products'].append(dict(id=slug,slug=slug,original_language='hu',production_status='print_source_pdf_available_physical_stock_unverified',editorial_status='compiled_and_edited_by_named_editor_separate_professional_approval_unverified',source_document_type='A4 PDF',number_of_pages=64,format='A4',content_description='Seven Christmas stories and legends from seven countries; seven colouring illustrations',editor='Sajbán-Frőhner Alexandra',rights_status='commercial_rights_not_verified',shop_url=None,price=None,image_type='original_pdf_cover_not_product_photo',variants=None,image_path=image,image_provenance='Original supplied PDF cover',preorder_request=dict(status='accepted_by_email',email='diofamuhelykozosseg@gmail.com',confirmation_required=True,request_not_binding_without_confirmation=True),category_id='mesek-foglalkoztatok'))
for cat in c['product_categories']:
    if cat['id']=='mesek-foglalkoztatok': cat['slugs'].append(slug)
write('catalog.json',json.dumps(c,ensure_ascii=False,indent=2)+'\n')
s=read('sitemap.xml')
for lang in data:
    block='  <url>\n    <loc>'+url(lang)+'</loc>\n    <lastmod>2026-11-30</lastmod>\n'+''.join('    <xhtml:link rel="alternate" hreflang="'+l+'" href="'+url(l if l!='x-default' else 'en')+'"/>\n' for l in ['en','hu','de','fr','x-default'])+'  </url>\n'
    s=s.replace('</urlset>',block+'</urlset>')
write('sitemap.xml',s)
s=read('llms.txt').replace('## Nine product editions','## Ten product editions').replace('all nine product editions','all ten product editions').replace('Planned future domain: https://foreverypath.com/ (not connected; do not treat as canonical yet)','Canonical domain: www.foreverypath.com')
s=s.replace('## Email pre-order requests','- Karácsonyi történetek – Színezhető oldalakkal: '+url('en')+'\n  Hungarian A4 anthology, 64 pages, seven stories from seven countries and seven colouring illustrations. Compiled and edited by Sajbán-Frőhner Alexandra. Original PDF cover; no physical stock or separate professional approval verified.\n\n## Email pre-order requests')
s=s.replace('The standalone webshop and domain remain in preparation.','The standalone webshop remains in preparation.')
write('llms.txt',s)
s=read('ai.txt').replace('All nine editions accept','All ten editions accept').replace('all other editions have been professionally approved','the other eight editions existing on 2026-11-21 have been professionally approved')
write('ai.txt',s+'\nChristmas anthology: Karácsonyi történetek, 64 A4 pages in Hungarian, seven stories and seven colouring pages, compiled and edited by Sajbán-Frőhner Alexandra. The cover is extracted from the supplied PDF, not a photograph of a physical product. Separate professional approval, stock and commercial rights are not verified.\n')
# Global social sharing image and favicon, including the four new pages.
for p in root.rglob('*.html'):
    s=read(p)
    lang=(re.search(r'<html[^>]*lang="([^"]+)"',s) or [None,'en'])[1][:2]
    s=re.sub(r'<link\b[^>]*rel=["\x27](?:shortcut icon|icon|apple-touch-icon)["\x27][^>]*>','',s,flags=re.I)
    s=meta(s,'og:image',og);s=meta(s,'og:image:alt',data.get(lang,data['en'])['alt'])
    if '<meta property="og:image"' not in s:
        s=s.replace('</head>',f'<meta property="og:image" content="{og}">\n<meta property="og:image:alt" content="{data.get(lang,data["en"])["alt"]}">\n</head>',1)
    s=s.replace('</head>','<link rel="icon" type="image/png" href="/assets/favicon.png">\n</head>',1)
    write(p,s)
for p in ['docs/SITE_MASTER.md','docs/NEW_PRODUCT_PLAYBOOK.md']:
    s=read(p)
    s=s.replace('880rzz/newvibe','strangerfake01/newvibe').replace('https://880rzz.github.io/newvibe/','https://www.foreverypath.com/')
    s+='\n\n## 2026-11-30 – Karácsonyi kiadvány és domain\nA kanonikus cím https://www.foreverypath.com/. A katalógus 10 terméket, 40 termékoldalt és 52 indexelhető lokalizált oldalt tartalmaz. Az új magyar A4-es Karácsonyi történetek kötet 64 oldalas, hét történettel és hét színezővel. A PDF nem publikus; a borító az eredeti PDF-ből származik. A favicon a feltöltött embléma, az OG-kép a kollekció illusztratív csoportképe. A korábbi kilenctermékes állapot történeti adat; az új kiadvány szakmai jóváhagyása és készlete külön igazolandó.\n'
    write(p,s)
# Verify core invariants without publishing the manuscript.
assert len(list(root.rglob('*.html')))==53
for lang in data:
    prefix='' if lang=='en' else lang+'/'
    s=read(prefix+'products/'+slug+'.html')
    assert '/analytics-consent.js' in s and '/assets/favicon.png' in s and 'mailto:diofamuhelykozosseg@gmail.com' in s
    assert len(re.findall(r'<article class="fep-card">',read(prefix+'catalog/index.html')))==10
    assert all(url(l) in s for l in data)
    assert '131 pages' not in s and '131 oldal' not in s and '131 Seiten' not in s
assert len(re.findall(r'<loc>',read('sitemap.xml')))==52
assert Path(image).is_file()
print('PASS: 10 products, 40 product pages, 53 HTML files, 52 sitemap URLs; favicon, collection OG and consent loader.')
