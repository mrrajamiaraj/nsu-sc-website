# noto-sans-bengali-subset.woff2

Noto Sans Bengali (SIL Open Font License 1.1, Google), reduced to what the site shows:

- the Bengali strings in `components/layout/Footer.tsx` and `components/contact/form/SmallPrint.tsx`,
- printable ASCII (the Latin inside those lines),
- weight 400 only (the variable font instanced at wght 400),
- every OpenType layout feature, so conjuncts and vowel signs shape as before.

To rebuild after changing or adding Bengali text, with `pip install fonttools brotli`, take the two
Noto Sans Bengali files next/font downloads (Bengali and Latin subsets, in `.next/static/media`
after a build with `Noto_Sans_Bengali` from `next/font/google`) and run:

```python
from fontTools.ttLib import TTFont
from fontTools.varLib import instancer
from fontTools import subset
from fontTools.merge import Merger

def static(src, out, text):
    f = instancer.instantiateVariableFont(TTFont(src), {"wght": 400, "wdth": 100})
    o = subset.Options(); o.layout_features = ["*"]; o.name_IDs = ["*"]; o.notdef_outline = True
    s = subset.Subsetter(o); s.populate(text=text); s.subset(f); f.save(out); return out

bn = static("bengali.woff2", "bn.ttf", BENGALI_TEXT + "\u200c\u200d\u25cc")
la = static("latin.woff2", "latin.ttf", "".join(chr(c) for c in range(0x20, 0x7f)) + "\u00a0")
m = Merger().merge([bn, la]); m.flavor = "woff2"; m.save("noto-sans-bengali-subset.woff2")
```

# inter-latin.woff2, newsreader-latin.woff2, newsreader-latin-italic.woff2

Inter and Newsreader (both SIL Open Font License 1.1, from Google Fonts), the Latin files
next/font used to download, cut down to weights 400 to 800: nothing on the site is lighter or
heavier in these two faces. Every glyph and OpenType feature is kept, and so is Newsreader's
optical size axis, so the letters look the same.

| File | Google's | Here |
| --- | --- | --- |
| inter-latin | 48 KB | 37 KB |
| newsreader-latin | 132 KB | 99 KB |
| newsreader-latin-italic | 147 KB | 109 KB |

They cover Western European Latin only. A letter outside it (ā, ş, đ) shows in the fallback font.
To rebuild, or to allow another weight, take the Latin files from `.next/static/media` after a
build with `Inter` / `Newsreader` from `next/font/google` and run:

```python
from fontTools.ttLib import TTFont
from fontTools.varLib import instancer

f = instancer.instantiateVariableFont(TTFont("inter.woff2"), {"wght": (400, 800)})
f.flavor = "woff2"; f.save("inter-latin.woff2")
```
