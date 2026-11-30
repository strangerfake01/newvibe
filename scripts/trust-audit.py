from pathlib import Path
from html.parser import HTMLParser
from urllib.parse import urlsplit, unquote
import json,re,html,collections,xml.etree.ElementTree as ET
root=Path('.')
origin='https://www.foreverypath.com/'
langs=['en','hu','de','fr']
def read(p): return Path(p).read_text(encoding='utf-8')
def write(p,s): Path(p).write_text(s,encoding='utf-8')
def prefix(l): return '' if l=='en' else l+'/'
catalog=json.loads(read('catalog.json'))
products=catalog['products']
assert len(products)==10
issues=[]
class Page(HTMLParser):
    def __init__(self,s):
        super().__init__(convert_charrefs=True); self.tags=[];self.feed(s)
    def handle_starttag(self,t,a): self.tags.append((t,dict(a)))
    def attrs(self,t,**kw): return [a for k,a in self.tags if k==t and all(a.get(x)==y for x,y in kw.items())]
copy={
'en':('Privacy and analytics','The website uses GitHub Pages for hosting. Technical request data may be processed by the hosting provider. If you send an email, your contact details and message are used to respond to your enquiry and agree any order terms. Optional analytics via Google Tag Manager (Google) are only loaded after your consent; the privacy settings control lets you reject or withdraw it. The site stores your choice in your browser. The reflection questionnaire is intended to run locally without transmitting its answers. Contact the editorial address above for privacy requests. Retention periods, the verified controller details, international transfers and the actual Google tag configuration require confirmation before this notice can be considered complete.','Privacy & analytics','Email enquiries are not confirmed orders.'),
'hu':('Adatvédelem és analitika','A weboldal tárhelyszolgáltatója a GitHub Pages. A technikai kérésadatokat a tárhelyszolgáltató kezelheti. E-mailes megkereséskor a kapcsolati adatokat és az üzenetet a válaszadáshoz és az esetleges rendelési feltételek egyeztetéséhez használjuk. Az opcionális Google Tag Manager (Google) csak hozzájárulás után töltődik be; az adatvédelmi beállításoknál az engedély elutasítható és visszavonható. A döntést a böngésző tárolja. Az önreflexiós kérdéssor helyi működésre készült, a válaszok továbbítása nélkül. Adatvédelmi megkeresés az előbbi e-mail-címen küldhető. Az adatmegőrzési időket, az igazolt adatkezelői adatokat, a nemzetközi adattovábbítást és a tényleges Google-tagkonfigurációt még pontosítani kell.','Adatvédelem és analitika','Az e-mailes érdeklődés nem visszaigazolt rendelés.'),
'de':('Datenschutz und Analyse','Die Website wird über GitHub Pages gehostet. Technische Anfragedaten können durch den Hostinganbieter verarbeitet werden. Bei E-Mail-Anfragen werden Kontaktdaten und Nachrichten zur Beantwortung und Abstimmung etwaiger Bestellbedingungen verwendet. Optionaler Google Tag Manager (Google) wird erst nach Einwilligung geladen; diese kann in den Datenschutzeinstellungen abgelehnt oder widerrufen werden. Die Auswahl wird im Browser gespeichert. Der Reflexionsfragebogen ist für die lokale Verarbeitung ohne Übermittlung der Antworten vorgesehen. Datenschutzanfragen sind an die oben genannte E-Mail-Adresse zu richten. Aufbewahrungsfristen, verifizierte Verantwortlichenangaben, internationale Datentransfers und die tatsächliche Tag-Konfiguration sind noch zu klären.','Datenschutz und Analyse','Eine E-Mail-Anfrage ist keine bestätigte Bestellung.'),
'fr':('Confidentialité et statistiques','Le site est hébergé par GitHub Pages. Les données techniques de requête peuvent être traitées par cet hébergeur. Lors d’une demande par e-mail, les coordonnées et le message servent à répondre et à convenir des éventuelles conditions de commande. Google Tag Manager (Google), facultatif, est chargé uniquement après consentement ; les paramètres de confidentialité permettent de refuser ou retirer ce consentement. Le choix est enregistré dans le navigateur. Le questionnaire de réflexion est conçu pour fonctionner localement, sans transmission des réponses. Les demandes de confidentialité peuvent être adressées au contact ci-dessus. Les durées de conservation, l’identité vérifiée du responsable, les transferts internationaux et la configuration effective des balises restent à préciser.','Confidentialité et statistiques','Un e-mail de demande ne confirme pas une commande.')
}
# Update outdated privacy wording and publish a clearly qualified notice.
for l in langs:
    p=prefix(l)+'about/index.html';s=read(p);title,body,label,_=copy[l]
    if 'id="privacy"' not in s:
        s=s.replace('</main>',f'<section class="section-shell fep-impressum" id="privacy"><h2>{title}</h2><p>{body}</p></section></main>',1)
    write(p,s)
# No remote font request before consent: use existing CSS fallback font stacks.
for p in root.rglob('*.html'):
    s=read(p);l=(re.search(r'<html[^>]*lang="([^"]+)"',s) or [None,'en'])[1][:2]
    s=re.sub(r'<link\b[^>]*(?:fonts\.googleapis\.com|fonts\.gstatic\.com)[^>]*>','',s,flags=re.I)
    # Catalog is a collection, not an online checkout.
    if p.as_posix().endswith('catalog/index.html'):
        def graph(m):
            j=json.loads(m[1])
            for n in j.get('@graph',[]):
                if n.get('@type')=='WebPage':
                    n['@type']='CollectionPage'
                    n['mainEntity']={'@type':'ItemList','numberOfItems':len(products),'itemListElement':[{'@type':'ListItem','position':i+1,'url':origin+prefix(l)+'products/'+x['slug']+'.html'} for i,x in enumerate(products)]}
            return '<script type="application/ld+json">'+json.dumps(j,ensure_ascii=False,separators=(',',':'))+'</script>'
        s=re.sub(r'<script type="application/ld\+json">(.*?)</script>',graph,s,count=1,flags=re.S)
    # Stable product identities across all language variants; page IDs stay localized.
    if '/products/' in '/'+p.as_posix():
        slug=p.stem
        def graph(m):
            j=json.loads(m[1]);g=j.get('@graph',[])
            remap={}
            for n in g:
                if n.get('@type') in ('Product','Book') and '@id' in n:
                    remap[n['@id']]=origin+'products/'+slug+'.html#'+n['@type'].lower()
            def walk(o):
                if isinstance(o,dict):
                    for k,v in list(o.items()):
                        if isinstance(v,str) and v in remap:o[k]=remap[v]
                        else:walk(v)
                elif isinstance(o,list):
                    for v in o:walk(v)
            walk(j)
            return '<script type="application/ld+json">'+json.dumps(j,ensure_ascii=False,separators=(',',':'))+'</script>'
        s=re.sub(r'<script type="application/ld\+json">(.*?)</script>',graph,s,count=1,flags=re.S)
    if 'class="fep-footer-nav"' in s and '#privacy"' not in s:
        s=re.sub(r'(<nav class="fep-footer-nav"[^>]*>)',lambda m:m[1]+f'<a href="/{prefix(l)}about/#privacy">{copy[l][2]}</a>',s,count=1)
    write(p,s)
# Restrict indexing of non-content implementation paths without blocking product assets.
write('robots.txt','User-agent: *\nAllow: /\nDisallow: /docs/\nDisallow: /scripts/\nDisallow: /.github/\nSitemap: '+origin+'sitemap.xml\n')
# Consent default and analytics-only explicit state before container load.
p=Path('analytics-consent.js');s=read(p)
s=s.replace('window.dataLayer.push({"gtm.start":Date.now(),event:"gtm.js"});','function gtag(){window.dataLayer.push(arguments);}\n gtag("consent","default",{analytics_storage:"denied",ad_storage:"denied",ad_user_data:"denied",ad_personalization:"denied"});\n gtag("consent","update",{analytics_storage:"granted",ad_storage:"denied",ad_user_data:"denied",ad_personalization:"denied"});\n window.dataLayer.push({"gtm.start":Date.now(),event:"gtm.js"});')
s=s.replace('else if(was==="yes"||loaded){','else if(was==="yes"||loaded){\n  if(window.dataLayer){(function(){window.dataLayer.push(arguments);})("consent","update",{analytics_storage:"denied",ad_storage:"denied",ad_user_data:"denied",ad_personalization:"denied"});}')
write(p,s)
# Audit every sitemap URL and all HTML metadata; do not conceal defects.
ns={'s':'http://www.sitemaps.org/schemas/sitemap/0.9','x':'http://www.w3.org/1999/xhtml'}
urls=[x.text for x in ET.parse('sitemap.xml').findall('.//s:loc',ns)]
assert len(urls)==len(set(urls))==52
def local(u):
    v=urlsplit(u);rel=unquote(v.path).lstrip('/')
    return Path(rel+'index.html' if not rel or rel.endswith('/') else rel)
counts=collections.Counter(); titles=collections.defaultdict(list); descriptions=collections.defaultdict(list)
for u in urls:
    p=local(u)
    if not p.is_file():issues.append(f'Missing sitemap file {p}');continue
    s=read(p);q=Page(s);l=q.attrs('html')[0].get('lang','')[:2];counts[l]+=1
    can=q.attrs('link',rel='canonical')
    if len(can)!=1 or can[0].get('href')!=u:issues.append(f'Canonical mismatch {p}')
    alts={x.get('hreflang'):x.get('href') for x in q.attrs('link',rel='alternate')}
    if set(alts)!=set(langs+['x-default']):issues.append(f'Alternate mismatch {p}')
    for k,v in alts.items():
        target=local(v)
        if not target.is_file():issues.append(f'Missing alternate {p}: {v}')
        elif u not in [x.get('href') for x in Page(read(target)).attrs('link',rel='alternate')]:issues.append(f'Nonreciprocal alternate {p}: {v}')
    if len(q.attrs('h1'))!=1:issues.append(f'H1 count {p}: {len(q.attrs("h1"))}')
    title=re.search(r'<title>(.*?)</title>',s,re.S)
    if title:titles[(l,html.unescape(title[1]))].append(str(p))
    else:issues.append(f'Missing title {p}')
    desc=q.attrs('meta',name='description')
    if len(desc)==1 and desc[0].get('content'):descriptions[(l,desc[0]['content'])].append(str(p))
    else:issues.append(f'Missing description {p}')
    for m in re.finditer(r'<script type="application/ld\+json">(.*?)</script>',s,re.S):
        try:json.loads(m[1])
        except ValueError:issues.append(f'Invalid JSON-LD {p}')
    if not q.attrs('script',src='/analytics-consent.js'):issues.append(f'Missing consent loader {p}')
    for a in q.attrs('img'):
        if 'alt' not in a:issues.append(f'Missing alt {p}: {a.get("src")}')
for d,label in [(titles,'title'),(descriptions,'description')]:
    for k,v in d.items():
        if len(v)>1:issues.append(f'Duplicate {label}: {v}')
assert dict(counts)=={l:13 for l in langs},counts
report=['# Four-language technical search and trust audit','Date: 2026-11-30','Scope: 52 sitemap routes; 13 per language; 10 product editions.','Static checks: canonical, reciprocal hreflang, title, description, H1, JSON-LD syntax, consent loader and image alt attributes.','## Findings']+(['- '+x for x in issues] or ['- No findings in the implemented static checks.'])+['','## Evidence boundaries','- Runtime network behaviour, GA4 receipt, Google tag configuration, Search Console indexing, CWV, rendered accessibility and legal controller/retention/transfer details remain unverified.','- No legal compliance certification or measured AI visibility is claimed.']
write('docs/FOUR_LANGUAGE_TRUST_AUDIT_2026-11-30.md','\n'.join(report)+'\n')
print('\n'.join(report))
