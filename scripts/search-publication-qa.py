"""Verify site semantics and checkout invariants across the full four-locale index."""
from pathlib import Path
from urllib.parse import urlparse
import json,re,sys,xml.etree.ElementTree as ET
from html import unescape
root=Path(__file__).resolve().parents[1]
base=Path(sys.argv[1])
load=lambda name:json.loads((root/name).read_text())
d=load('publication-directory.json')
c=load('catalog.json')
old=json.loads((base/'catalog.json').read_text())
for n in ('order-config.js','order-cart.js','order-intake.js','analytics-consent.js','basket.js','locale-router.js','robots.txt','pickup-map.html'):
 assert (root/n).read_bytes()==(base/n).read_bytes(),n
for newer,older in zip(c['products'],old['products'],strict=True):
 for k in set(newer)|set(older):
  if k not in ('image_type','image_path','image_provenance'):
   assert newer.get(k)==older.get(k),(newer['slug'],k)
assert len(d['products'])==len(c['products'])==21
assert d['canonicalDomain']=='foreverypath.com' and d['brand']=='For Every Path'
assert re.sub(r'<lastmod>[^<]+</lastmod>','',(root/'sitemap.xml').read_text())==re.sub(r'<lastmod>[^<]+</lastmod>','',(base/'sitemap.xml').read_text())
urls=[e.text for e in ET.parse(root/'sitemap.xml').getroot().findall('.//{*}loc')]
assert len(urls)==len(set(urls))==96
title=set(); routes={}
for url in urls:
 rel=urlparse(url).path.lstrip('/')+('index.html' if url.endswith('/') else '')
 t=(root/rel).read_text(); old_html=(base/rel).read_text()
 assert '<meta name="robots" content="noindex' not in t
 for pattern in [r'<link [^>]+rel="canonical"[^>]+>',r'<link [^>]+hreflang="[^"]+"[^>]+>']:
  assert re.findall(pattern,t)==re.findall(pattern,old_html),(rel,pattern)
 alt=dict(re.findall(r'<link rel="alternate" hreflang="([^"]+)" href="([^"]+)"',t))
 lang=re.search(r'<html lang="([^"]+)"',t)[1]
 assert set(alt)=={'en','hu','de','fr','x-default'} and alt[lang]==url and alt['x-default']==alt['en']
 routes[url]=alt
 name=re.search(r'<title>(.*?)</title>',t,re.S)[1]
 assert (lang,name) not in title,rel
 title.add((lang,name))
 assert '<meta property="og:site_name" content="For Every Path">' in t
 assert len(re.findall(r'<h1(?:\s|>)',t))==1,rel
 assert t.count('class="fep-menu-bullet" aria-hidden="true">•')>=8,rel
 s=json.loads(re.search(r'<script type="application/ld\+json">([^<]+)</script>',t)[1])
 g=s['@graph']; page=next(x for x in g if x['@type'] in ('WebPage','AboutPage','CollectionPage'))
 assert page['@id']==url+'#page' and page['url']==url and page['inLanguage']==lang
 assert page['isPartOf']['@id']=='https://www.foreverypath.com/#website'
 assert page['name']==unescape(name)
 assert page['description']==unescape(re.search(r'<meta name="description" content="([^"]+)"',t)[1])
 assert sum(x.get('@id')=='https://www.foreverypath.com/#brand' and x.get('name')=='For Every Path' for x in g)==1
 assert sum(x.get('@id')=='https://www.foreverypath.com/#creator' and x.get('name')=='Sajbán-Frőhner Alexandra' for x in g)==1
 if page['@type']=='CollectionPage':
  assert page['mainEntity']['numberOfItems']==len(page['mainEntity']['itemListElement'])==21
  for x in d['localized'][lang]['answers']:
   assert x['question'] in unescape(t) and x['answer'] in unescape(t)
 if rel.endswith('-karacsonyi-szinezokartyak.html'):
  x=next(x for x in g if x['@type']=='Product')
  assert x['offers']['price']==2999 and x['offers']['priceCurrency']=='HUF'
  assert re.search(r'<img [^>]+-cover.webp',t) and 'format=pdf' in t
  for temp in (x['image'],re.search(r'property="og:image" content="([^"]+)"',t)[1]):
   assert (root/urlparse(temp).path.lstrip('/')).is_file(),temp
  assert 'hangulatgrafika' not in t
 for path in re.findall(r'\b(?:src|href)="([^"]+\.pdf)(?:[?#][^"]*)?"',t):raise AssertionError(path)
for u,alt in routes.items():
 assert all(routes[v]==alt for v in alt.values()),u
for item in d['products']:
 assert set(item['localizations'])=={'en','hu','de','fr'} and item['sourceLanguage']=='hu'
 assert all(x['url'] in urls for x in item['localizations'].values())
assert not {p.relative_to(root) for p in root.rglob('*.pdf')}-{p.relative_to(base) for p in base.rglob('*.pdf')}
assert len({p.name for p in (root/'assets').glob('*-karacsonyi-szinezokartyak-cover.webp')})==11
print('96 indexable routes; 21 product editions / 84 localized pages; 11 matching covers; checkout and privacy unchanged.')
