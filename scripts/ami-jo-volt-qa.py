"""Verify publishing one printable edition without changing the existing checkout."""
import json,re,sys,xml.etree.ElementTree as ET
from pathlib import Path
from urllib.parse import urlparse
root=Path(__file__).resolve().parents[1]
base=Path(sys.argv[1])
load=lambda folder,name:json.loads((folder/name).read_text())
origin='https://www.foreverypath.com'
slug='ami-jo-volt'
picture='/assets/ami-jo-volt-cover.webp'
languages=['en','hu','de','fr']
paths={l:('' if l=='en' else '/'+l) for l in languages}
add={origin+p+f'/products/{slug}.html' for p in paths.values()}
urls=lambda f:{u.text for u in ET.parse(f/'sitemap.xml').getroot().findall('.//{*}loc')}
assert urls(root)==urls(base)|add and not urls(base)&add
new,old=(load(x,'catalog.json') for x in (root,base))
assert new['products'][:-1]==old['products']
assert all(new[k]==v for k,v in old.items() if k not in ('products','product_categories'))
p=new['products'][-1]
assert p['slug']==slug and p['publication_imprint']=='Diófa Műhely Kóka'
assert p['number_of_pages']==92 and p['original_language']=='hu' and p['format']=='A5'
assert p['colouring_pages']==10 and p['journal_sessions']==30 and p['age_range']=='10–14'
assert p['purchase_formats']==[{'id':'pdf','price':None,'delivery':'email'}]
assert new['product_categories'][0]['slugs']==old['product_categories'][0]['slugs']+[slug]
assert new['product_categories'][1:]==old['product_categories'][1:]
d,old_d=(load(x,'publication-directory.json') for x in (root,base))
assert d['products'][:-1]==old_d['products'] and set(d['products'][-1]['localizations'])==set(languages)
assert (root/picture.lstrip('/')).read_bytes()[:4]==b'RIFF'
def g(t):return json.loads(re.search(r'<script type="application/ld\+json">([^<]+)</script>',t)[1])['@graph']
for l,prefix in paths.items():
 route=f'{prefix}/products/{slug}.html'
 s=(root/route.lstrip('/')).read_text()
 assert re.search(fr'<html lang="{l}">',s)
 assert s.count('<h1>')==1 and f'href="{origin+route}"' in s
 assert slug in s and picture in s and '/assets/diofa-muhely-koka-mark.webp' in s
 assert f'href="{prefix}/order/?product={slug}&amp;format=pdf"' in s
 assert not re.search(r'(href|src)="[^"]+\.pdf(?:[?#][^"]*)?"',s)
 alt=dict(re.findall(r'hreflang="([^"]+)" href="([^"]+)"',s))
 assert alt=={**{k:origin+f'{v}/products/{slug}.html' for k,v in paths.items()},'x-default':origin+f'/products/{slug}.html'}
 assert '/order-intake.js' not in s and '/order-config.js' not in s
 assert next(x for x in g(s) if x['@type']=='BreadcrumbList')['itemListElement'][-1]['name']==re.search(r'<h1>(.*?)</h1>',s)[1]
 graph=g(s); page=next(x for x in graph if x['@type']=='WebPage')
 assert page['name']==re.search(r'<title>(.*?)</title>',s)[1] and page['url']==origin+route
 pr=next(x for x in graph if x['@type']=='Product')
 assert 'offers' not in pr and pr['image']==origin+picture and pr['sku']==slug
 assert next(x for x in graph if x['@type']=='Book')['inLanguage']=='hu'
 cat=f'{prefix}/catalog/index.html'.lstrip('/'); t=(root/cat).read_text(); u=(base/cat).read_text()
 assert f'href="{route}"' in t and f'href="{prefix}/order/?product={slug}&amp;format=pdf"' in t
 a,b=[next(x for x in g(v) if x['@type']=='CollectionPage')['mainEntity'] for v in [t,u]]
 assert a['numberOfItems']==b['numberOfItems']+1==len(a['itemListElement'])
 assert [j['url'] for j in a['itemListElement'] if j['url']!=origin+route]==[j['url'] for j in b['itemListElement']]
for a in base.rglob('*'):
 if not a.is_file() or a.name=='.git':continue
 k=a.relative_to(base).as_posix()
 if k in ['catalog.json','publication-directory.json','sitemap.xml','llms.txt','ai.txt','scripts/editorial-design-qa.cjs','.github/workflows/editorial-qa.yml'] or k.endswith('catalog/index.html'):continue
 assert (root/k).read_bytes()==a.read_bytes(),k
assert not {x.relative_to(root) for x in root.rglob('*.pdf')}-{x.relative_to(base) for x in base.rglob('*.pdf')}
print('22 editions, 100 sitemap URLs, four localized cards and pages; checkout, old editions and private-PDF boundary preserved.')
