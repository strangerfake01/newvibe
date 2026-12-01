"""Read-only, compare the proposed edition to the precise baseline."""
from pathlib import Path
from urllib.parse import urlparse
import re,sys,xml.etree.ElementTree as ET
base=Path(sys.argv[1])
site=Path(__file__).resolve().parent.parent
def tags(html):
    return re.findall(r'<(?:title(?: [^>]*)?>.*?</title>|meta\b[^>]+(?:name="(?:description|robots)"|property="og:[^"]+")[^>]*>|link\b[^>]+rel="(?:canonical|alternate)"[^>]*>|script type="application/ld\+json">.*?</script>)',html,flags=re.S)
rebrand = (site/'assets/diofa-muhely-koka-mark.webp').exists() and len(__import__('json').loads((site/'catalog.json').read_text())['products'])==13
if rebrand:
    import json
    read=lambda p,n: json.loads((p/n).read_text())
    oldcat,newcat=read(base,'catalog.json'),read(site,'catalog.json')
    assert all(x==newcat[k] for k,x in oldcat.items() if k not in ('products','product_categories'))
    assert newcat['products'][:len(oldcat['products'])]==oldcat['products']
    assert newcat['publication_imprint']=='Diófa Műhely Kóka'
    for p in newcat['products'][len(oldcat['products']):]:
        assert p['original_language']=='hu' and p['number_of_pages']==11 and p['printable_sheets']==10 and p['card_count']==40
        assert p['purchase_formats']==[{'id':'pdf','price':2999,'delivery':'email'}]
    assert not {p.relative_to(site) for p in site.rglob('*.pdf')}-{p.relative_to(base) for p in base.rglob('*.pdf')}
for rel in ['catalog.json','order-config.js','robots.txt','sitemap.xml','llms.txt','ai.txt','pickup-map.html']:
    if rebrand and rel in ('catalog.json','sitemap.xml','llms.txt','ai.txt'): continue
    assert (site/rel).read_bytes()==(base/rel).read_bytes(),rel
urls=[urlparse(x.text).path for x in ET.parse(site/'sitemap.xml').getroot().findall('.//{*}loc')]
assert len(urls)==len(set(urls))==(64 if rebrand else 52)
base_urls=[urlparse(x.text).path for x in ET.parse(base/'sitemap.xml').getroot().findall('.//{*}loc')]
assert set(base_urls)<=set(urls)
product_count=0
for url in urls+['/order/','/hu/order/','/de/order/','/fr/order/']:
    rel=url.lstrip('/')+('index.html' if url.endswith('/') else '')
    new=(site/rel).read_text()
    old=(base/rel).read_text() if (base/rel).exists() else ''
    if rebrand:
        if old:
            older=tags(old);newer=tags(new)
            canonical=lambda ts: [x for x in ts if x.startswith('<link') or 'name="robots"' in x]
            assert canonical(older)==canonical(newer),(rel,'canonical, language links, indexability')
            norm=lambda x: re.sub('Diófa Műhely(?! Kóka)','Diófa Műhely Kóka',x)
            if not rel.endswith('catalog/index.html'):
                assert [norm(x) for x in older]==newer,(rel,'stable metadata except updated imprint')
        else:
            assert rel.endswith('-karacsonyi-szinezokartyak.html')
            assert sum('rel="alternate"' in x for x in tags(new))==5 and sum('rel="canonical"' in x for x in tags(new))==1,rel
        assert new.count('/assets/diofa-muhely-koka-mark.webp')==2,rel
    else:
        assert tags(old)==tags(new),('head metadata',rel)
    assert re.search(r'<html lang="(?:en|hu|de|fr)">',new),rel
    assert '/basket.js?v=1' in new,rel
    assert (('analytics-consent.js' in old) if old else True)==bool(re.search(r'analytics-consent\.js\?v=20261201[a-z]*"',new)),rel
    if '/products/' in url:
        product_count+=1
        links=re.findall(r'<a[^>]*class="[^"]*fep-preorder-action[^"]*"[^>]*href="([^"]+)',new)
        for link in links:
            assert re.search(r'/order/\?product='+re.escape(Path(url).stem)+r'(?:$|&)',link),(rel,link)
    for img in re.findall(r'<img\b[^>]*>',new):
        assert re.search(r'\balt="[^"]*"',img),(rel,img)
assert product_count==(52 if rebrand else 40),product_count
def logic(text):
    # Dialog plumbing can change. Guard the full storage, GTM load, denial,
    # cookie cleanup and reload rules rather than comparing UI setup.
    data=text[text.index('const key='):text.index('const panel=')]
    return data.replace(' renderSettings(false);',' panel.hidden=true;')
assert logic((base/'analytics-consent.js').read_text())==logic((site/'analytics-consent.js').read_text())
print(f'PASS: {len(urls)+4} routes and {product_count} product pages; existing URLs, transactional data and consent logic preserved.')
