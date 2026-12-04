"""Protect Alexandra's original copy while checking public discovery consistency."""
from pathlib import Path
from html import unescape
import json,re,sys

root=Path(__file__).resolve().parents[1]
base=Path(sys.argv[1])
directory=json.loads((root/'publication-directory.json').read_text())
old_directory=json.loads((base/'publication-directory.json').read_text())
domain='https://www.foreverypath.com'
creator=domain+'/#creator'
portrait=directory['creator']['portrait']
assert directory['products']==old_directory['products']
assert directory['physicalShipping']==old_directory['physicalShipping']
assert directory['digitalDelivery']==old_directory['digitalDelivery']
assert (root/portrait.removeprefix(domain+'/')).is_file()
for f in ('catalog.json','order-intake.js','contact.js','analytics-consent.js','robots.txt'):
    assert (root/f).read_bytes()==(base/f).read_bytes(),f

manuscript=r'<(?:p|h1|h2)\b[^>]*data-alexandra-manuscript[^>]*>.*?</(?:p|h1|h2)>'
for lang,local in directory['localized'].items():
    prefix='' if lang=='en' else lang+'/'
    home=prefix+'index.html'
    about=prefix+'about/index.html'
    a=(root/about).read_text()
    h=(root/home).read_text()
    before=(base/about).read_text()
    unchanged=re.findall(manuscript,a,re.S)
    assert unchanged and unchanged==re.findall(manuscript,before,re.S),lang
    assert h.split('</head>',1)[1]==(base/home).read_text().split('</head>',1)[1],lang
    assert re.findall(r'<(?:aside|section)[^>]*id="impressum"[^>]*>.*?</(?:aside|section)>',a,re.S)==re.findall(r'<(?:aside|section)[^>]*id="impressum"[^>]*>.*?</(?:aside|section)>',before,re.S)
    plain=unescape(a)
    for answer in local['creatorProfile']['answers']:
        assert '<h3>'+answer['question']+'</h3>' in plain and '<p>'+answer['answer']+'</p>' in plain,(lang,answer)
    for key in ('description','og:description','twitter:description'):
        assert re.search(r'<meta (?:name|property)="'+key+r'" content="([^"]+)',a)[1]==local['creatorProfile']['summary'],lang
        assert re.search(r'<meta (?:name|property)="'+key+r'" content="([^"]+)',h)[1]==local['description'],lang
    for url,key in [(local['about'],'AboutPage'),(local['home'],'WebPage')]:
        doc=a if key=='AboutPage' else h
        graph=json.loads(re.search(r'<script type="application/ld\+json">(.*?)</script>',doc,re.S)[1])['@graph']
        people=[n for n in graph if n['@type']=='Person']
        assert len(people)==1 and people[0]['@id']==creator and people[0]['image']==portrait,lang
        assert not any(n.get('@type') in ('Organization','LocalBusiness') or 'address' in n for n in graph),lang
        page=next(n for n in graph if n['@type']==key)
        if key=='AboutPage':
            assert page['author']==page['mainEntity']=={'@id':creator}
            assert page['primaryImageOfPage']['url']==portrait
        else:
            assert {'@id':local['about']+'#page'} in page['mentions']
    assert local['about']+'#about-in-brief' in (root/'llms.txt').read_text()
    assert local['about']+'#about-in-brief' in (root/'ai.txt').read_text()
    assert f'href="/{prefix}catalog/"' in a and f'href="/{prefix}order/"' in a
assert not {p.relative_to(root) for p in root.rglob('*.pdf')}-{p.relative_to(base) for p in base.rglob('*.pdf')}
print('4 localized author profiles and homepages; original text, order, privacy and product data preserved.')
