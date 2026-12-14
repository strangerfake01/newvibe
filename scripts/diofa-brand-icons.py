"""Generate or check the public favicons from the canonical Diófa mark."""
import argparse
from io import BytesIO
from pathlib import Path
import re
from PIL import Image, ImageChops, ImageOps

ROOT = Path(__file__).resolve().parents[1]
MARK = '/assets/diofa-muhely-koka-mark.webp'

def icon():
    mark = Image.open(ROOT / MARK[1:]).convert('RGBA')
    if mark.getbbox():
        mark = mark.crop(mark.getbbox())
    mark = ImageOps.contain(mark, (160, 160), Image.Resampling.LANCZOS)
    output = Image.new('RGBA', (192, 192), '#f4eee3')
    output.alpha_composite(mark, ((192-mark.width)//2,(192-mark.height)//2))
    return output.convert('RGB')

def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('--check', action='store_true')
    args = parser.parse_args()
    base = icon()
    png, ico = ROOT/'assets/favicon.png', ROOT/'favicon.ico'
    sizes = [(16,16),(32,32),(48,48)]
    if not args.check:
        base.save(png, optimize=True)
        base.save(ico, sizes=sizes)
        return
    assert not ImageChops.difference(Image.open(png).convert('RGB'),base).getbbox(), png
    temp = BytesIO()
    base.save(temp, format='ICO', sizes=sizes)
    temp.seek(0)
    expected, actual = Image.open(temp), Image.open(ico)
    assert actual.ico.sizes() == set(sizes)
    for size in sizes:
        assert not ImageChops.difference(expected.ico.getimage(size).convert('RGB'),actual.ico.getimage(size).convert('RGB')).getbbox(), size
    card = ROOT/'assets/diofa-muhely-koka-share.jpg'
    assert Image.open(card).size == (1200,630), card
    assert (ROOT/'assets/newvibe-og.jpg').read_bytes() == card.read_bytes()
    assert Image.open(ROOT/'apple-touch-icon.png').size == (180,180)
    for locale in ('','hu','de','fr'):
        s = (ROOT/locale/'professionals/index.html').read_text()
        url = 'https://www.foreverypath.com/assets/diofa-muhely-koka-share.jpg'
        assert f'property="og:image" content="{url}"' in s, locale
        assert f'name="twitter:image" content="{url}"' in s, locale
        assert 'rel="apple-touch-icon" href="/apple-touch-icon.png"' in s, locale
    pages = 0
    for p in ROOT.rglob('*.html'):
        if any(part.startswith('.') or part == 'node_modules' for part in p.relative_to(ROOT).parts):
            continue
        s = p.read_text()
        if 'class="brand-mark"' not in s:
            continue
        headers = re.findall(r'<span class="brand-mark"[^>]*>(.*?)</span>', s, re.S)
        assert headers and all(f'src="{MARK}"' in x for x in headers), p
        assert re.search(r'<link rel="icon"[^>]*href="/assets/favicon\.png(?:\?[^"]*)?"',s), p
        assert 'M36 17c-8-13-30-13-30 0' not in s, p
        pages += 1
    assert pages >= 109, pages
    print(f'{pages} branded pages share the Diófa mark and the generated PNG/ICO favicons.')

if __name__ == '__main__':
    main()
