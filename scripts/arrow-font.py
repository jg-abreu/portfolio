"""Builds public/fonts/arrows.woff2: the site's own arrows (← ↑ → ↓ ↖ ↗ ↘ ↙).

Archivo and Besley have no arrows, so each browser drew them with whatever font it had. This small
font holds only the eight arrows, drawn here from one shape (a shaft and a head with two arms at 45
degrees) turned to each direction. layouts/Base.astro puts it first in the title and text stacks
with a unicode-range, so it is used for the arrows and for nothing else. It is served as a file of
its own (public/), because the site's content policy does not allow fonts inlined in the page.

The .woff2 is committed, so builds never need Python. To change the arrows:
    pip install fonttools brotli
    python scripts/arrow-font.py
"""
from math import cos, radians, sin, sqrt
from pathlib import Path

from fontTools.fontBuilder import FontBuilder
from fontTools.pens.ttGlyphPen import TTGlyphPen

EM = 1000
STROKE = 88  # close to the stems of the text at weight 500
ARM = 265  # how far each arm of the head reaches, across and back
MIDDLE = 345  # height of the arrows' middle: half the height of a capital letter

# name, code point, turn in degrees from "pointing right", length, advance width
ARROWS = [
    ('arrowleft', 0x2190, 180, 720, 840),
    ('arrowup', 0x2191, 90, 700, 640),
    ('arrowright', 0x2192, 0, 720, 840),
    ('arrowdown', 0x2193, 270, 700, 640),
    ('arrowupleft', 0x2196, 135, 700, 640),
    ('arrowupright', 0x2197, 45, 700, 640),
    ('arrowdownright', 0x2198, 315, 700, 640),
    ('arrowdownleft', 0x2199, 225, 700, 640),
]


def pointing_right(length):
    """The arrow around the origin, as two clockwise outlines: the shaft and the head."""
    tail, tip, half, cut = -length / 2, length / 2, STROKE / 2, STROKE / sqrt(2)
    shaft = [(tail, -half), (tail, half), (tip - STROKE, half), (tip - STROKE, -half)]
    head = [
        (tip, 0),
        (tip - ARM, -ARM),
        (tip - ARM - cut, -ARM + cut),
        (tip - STROKE * sqrt(2), 0),
        (tip - ARM - cut, ARM - cut),
        (tip - ARM, ARM),
    ]
    return [shaft, head]


def glyph(turn, length, advance):
    """The glyph and its left side bearing."""
    pen = TTGlyphPen(None)
    c, s = cos(radians(turn)), sin(radians(turn))
    left = advance
    for outline in pointing_right(length):
        points = [(round(advance / 2 + x * c - y * s), round(MIDDLE + x * s + y * c)) for x, y in outline]
        left = min(left, *(x for x, _ in points))
        pen.moveTo(points[0])
        for point in points[1:]:
            pen.lineTo(point)
        pen.closePath()
    return pen.glyph(), left


def main():
    names = ['.notdef'] + [name for name, *_ in ARROWS]
    glyphs = {'.notdef': TTGlyphPen(None).glyph()}
    metrics = {'.notdef': (500, 0)}
    for name, _, turn, length, advance in ARROWS:
        glyphs[name], left = glyph(turn, length, advance)
        metrics[name] = (advance, left)

    font = FontBuilder(EM, isTTF=True)
    font.setupGlyphOrder(names)
    font.setupCharacterMap({code: name for name, code, *_ in ARROWS})
    font.setupGlyf(glyphs)
    font.setupHorizontalMetrics(metrics)
    font.setupHorizontalHeader(ascent=800, descent=-200)
    font.setupNameTable({'familyName': 'JA Arrows', 'styleName': 'Regular'})
    font.setupOS2(sTypoAscender=800, sTypoDescender=-200, usWinAscent=800, usWinDescent=200)
    font.setupPost()
    font.font.flavor = 'woff2'
    out = Path(__file__).resolve().parent.parent / 'public' / 'fonts' / 'arrows.woff2'
    out.parent.mkdir(parents=True, exist_ok=True)
    font.save(out)
    print(f'{out.relative_to(out.parents[2])}: {out.stat().st_size} bytes')


if __name__ == '__main__':
    main()
