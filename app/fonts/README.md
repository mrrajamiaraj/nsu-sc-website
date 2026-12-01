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
