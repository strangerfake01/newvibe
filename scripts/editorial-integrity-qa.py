"""Read-only, compare the proposed edition to the precise baseline."""
from pathlib import Path
from urllib.parse import urlparse
import re,sys,xml.etree.ElementTree as ET
base=Path(sys.argv[1])
site=Path(__file__).resolve().parent.parent
def tags(html):
    return re.findall(r'<(?:title(?: [^>]*)?>.*?</title>|meta\b[^>]+(?:name="(?:description|robots)"|property="og:[^"]+")[^>]*>|link\b[^>]+rel="(?:canonical|alternate)"[^>]*>|script type="application/ld\+json">.*?</script>)',html,flags=re.S)
for rel in ['catalog.json','order-config.js','robots.txt','sitemap.xml','llms.txt','ai.txt','pickup-map.html']:
    assert (site/rel).read_bytes()==(base/rel).read_bytes(),rel
urls=[urlparse(x.text).path for x in ET.parse(site/'sitemap.xml').getroot().findall('.//{*}loc')]
assert len(urls)==len(set(urls))==52
product_count=0
for url in urls+['/order/','/hu/order/','/de/order/','/fr/order/']:
    rel=url.lstrip('/')+('index.html' if url.endswith('/') else '')
    old=(base/rel).read_text();new=(site/rel).read_text()
    assert tags(old)==tags(new),('head metadata',rel)
    assert re.search(r'<html lang="(?:en|hu|de|fr)">',new),rel
    assert '/basket.js?v=1' in new,rel
    assert ('analytics-consent.js' in old)==bool(re.search(r'analytics-consent\.js\?v=20261201[a-z]*"',new)),rel
    if '/products/' in url:
        product_count+=1
        links=re.findall(r'<a[^>]*class="[^"]*fep-preorder-action[^"]*"[^>]*href="([^"]+)',new)
        for link in links:
            assert re.search(r'/order/\?product='+re.escape(Path(url).stem)+r'(?:$|&)',link),(rel,link)
    for img in re.findall(r'<img\b[^>]*>',new):
        assert re.search(r'\balt="[^"]*"',img),(rel,img)
assert product_count==40,product_count
def logic(text):
    # Dialog plumbing can change. Guard the full storage, GTM load, denial,
    # cookie cleanup and reload rules rather than comparing UI setup.
    data=text[text.index('const key='):text.index('const panel=')]
    return data.replace(' renderSettings(false);',' panel.hidden=true;')
assert logic((base/'analytics-consent.js').read_text())==logic((site/'analytics-consent.js').read_text())
print('PASS: 56 routes, 40 product pages; production metadata, transactional data, and consent logic are unchanged.')
