"""Builds the production font files for the site from the upstream @fontsource-variable files.

  python build_fonts.py <fontsource-dir> <out-dir>

What it does
  1. Atkinson Hyperlegible Next: redraws the zero without its slash (the two half counters are
     replaced by one counter, mirrored from the font's own lower-left quadrant, in every master).
  2. Subsets all three files to the characters an English-language site needs.
  3. Narrows the weight axes to the range the design uses.
"""
import sys, os, copy
from fontTools.ttLib import TTFont
from fontTools.ttLib.tables._g_l_y_f import GlyphCoordinates
from fontTools.ttLib.tables.TupleVariation import TupleVariation
from fontTools.varLib import instancer
from fontTools.varLib.iup import iup_delta
from fontTools import subset

SRC, OUT = sys.argv[1], sys.argv[2]
os.makedirs(OUT, exist_ok=True)

# Basic Latin, Latin-1 punctuation and letters, typographic quotes and dashes, a few symbols.
TEXT_UNICODES = (
    list(range(0x20, 0x7F))
    + [0xA0, 0xA7, 0xA9, 0xAB, 0xAE, 0xB0, 0xB1, 0xB7, 0xBB, 0xBC, 0xBD, 0xBE, 0xD7, 0xF7]
    + list(range(0xC0, 0x100))
    + [0x2013, 0x2014, 0x2018, 0x2019, 0x201C, 0x201D, 0x2022, 0x2026, 0x2032, 0x2033, 0x2122, 0x2190, 0x2191, 0x2192, 0x2193, 0x2212]
)
# The display face sets headings, numerals and a few labels. It carries fewer accented letters.
DISPLAY_UNICODES = (
    list(range(0x20, 0x7F))
    + [0xA0, 0xA7, 0xA9, 0xB0, 0xB7, 0xBD, 0xC9, 0xE0, 0xE1, 0xE7, 0xE8, 0xE9, 0xEA, 0xED, 0xEF, 0xF1, 0xF3, 0xF6, 0xFA, 0xFC]
    + [0x2013, 0x2014, 0x2018, 0x2019, 0x201C, 0x201D, 0x2026]
)


def contours(coords, ends):
    out, start = [], 0
    for e in ends:
        out.append(list(range(start, e + 1)))
        start = e + 1
    return out


def unslash_zero(font):
    """Replace the two half counters of `zero` with one full counter."""
    glyf, gvar = font['glyf'], font['gvar']
    g = glyf['zero']
    coords, ends, flags = g.getCoordinates(glyf)
    cs = contours(coords, ends)
    assert len(cs) == 3, 'zero is expected to have an outer contour and two half counters'
    outer, lower_left = cs[0], cs[1]
    n_old = len(coords)

    def master_points(deltas):
        pts = [(coords[i][0] + (deltas[i][0] if deltas else 0), coords[i][1] + (deltas[i][1] if deltas else 0)) for i in range(n_old)]
        return pts

    def build_counter(pts):
        ox = [pts[i][0] for i in outer]; oy = [pts[i][1] for i in outer]
        cx = (min(ox) + max(ox)) / 2; cy = (min(oy) + max(oy)) / 2
        ll = [pts[i] for i in lower_left]
        # The lower-left half counter runs: bottom (on), ..., slash corner, slash corner, ..., left extreme, ..., bottom.
        # Its last five points are the untouched lower-left quadrant: left extreme (on), three controls, then back to index 0.
        left, c1, c2, c3 = ll[-4], ll[-3], ll[-2], ll[-1]
        bottom = ll[0]
        mx = lambda p: (2 * cx - p[0], p[1])
        my = lambda p: (p[0], 2 * cy - p[1])
        mxy = lambda p: (2 * cx - p[0], 2 * cy - p[1])
        # counter-clockwise from the bottom: right-bottom, right, right-top, top, left-top, left, left-bottom
        return [
            bottom, mx(c3), mx(c2), mx(c1),
            mx(left), mxy(c1), mxy(c2), mxy(c3),
            my(bottom), my(c3), my(c2), my(c1),
            left, c1, c2, c3,
        ]

    ll_flags = [flags[i] for i in lower_left]
    # flags for: bottom(on) c c c right(on) c c c top(on) c c c left(on) c c c
    assert ll_flags[0] & 1 and ll_flags[-4] & 1 and not (ll_flags[-1] & 1 or ll_flags[-2] & 1 or ll_flags[-3] & 1), ll_flags
    new_flags_counter = [1, 0, 0, 0] * 4

    base_pts = master_points(None)
    new_counter = build_counter(base_pts)
    new_coords = [base_pts[i] for i in outer] + new_counter
    new_coords = [(round(x), round(y)) for x, y in new_coords]

    # Variations: rebuild each master, redo the construction, store the difference.
    new_vars = []
    for tv in gvar.variations['zero']:
        d = list(tv.coordinates)
        if any(v is None for v in d[:n_old]):
            full = iup_delta(d[:n_old], coords, list(ends))
            d = list(full) + d[n_old:]
        m_pts = master_points(d[:n_old])
        m_counter = build_counter(m_pts)
        m_coords = [m_pts[i] for i in outer] + m_counter
        deltas = [(round(m[0] - b[0]), round(m[1] - b[1])) for m, b in zip(m_coords, new_coords)]
        deltas += [d[i] if d[i] is not None else (0, 0) for i in range(n_old, len(d))]  # phantom points
        new_vars.append(TupleVariation(tv.axes, deltas))

    g.coordinates = GlyphCoordinates(new_coords)
    g.endPtsOfContours = [len(outer) - 1, len(outer) + 15]
    g.flags = bytearray([flags[i] for i in outer] + new_flags_counter)
    g.numberOfContours = 2
    g.recalcBounds(glyf)
    gvar.variations['zero'] = new_vars


def make(src_name, out_name, unicodes, limits, patch=None, features=('kern', 'liga', 'ccmp', 'locl', 'rvrn', 'tnum', 'pnum', 'mark', 'mkmk')):
    font = TTFont(os.path.join(SRC, src_name))
    font.flavor = None
    if patch:
        patch(font)
    opts = subset.Options()
    opts.layout_features = list(features)
    opts.name_IDs = [1, 2, 3, 4, 5, 6, 13, 14]
    opts.name_languages = [0x409]
    opts.notdef_outline = True
    opts.glyph_names = False
    opts.hinting = False
    opts.drop_tables += ['DSIG', 'gasp', 'prep', 'fpgm', 'cvt ']
    sub = subset.Subsetter(opts)
    sub.populate(unicodes=unicodes)
    sub.subset(font)
    if limits:
        font = instancer.instantiateVariableFont(font, limits)
    font.flavor = 'woff2'
    out = os.path.join(OUT, out_name)
    font.save(out)
    print(f'{out_name}: {os.path.getsize(out) / 1024:.1f} KB, {len(font.getGlyphOrder())} glyphs')


if __name__ == '__main__':
    A = 'atkinson-hyperlegible-next/files/atkinson-hyperlegible-next-latin-wght-normal.woff2'
    FR = 'fraunces/files/fraunces-latin-opsz-normal.woff2'
    FI = 'fraunces/files/fraunces-latin-opsz-italic.woff2'
    make(A, 'atkinson-hyperlegible-next-var.woff2', TEXT_UNICODES, {'wght': (400, 700)}, patch=unslash_zero)
    make(FR, 'fraunces-var.woff2', DISPLAY_UNICODES, {'wght': (300, 600)})
    make(FI, 'fraunces-italic-var.woff2', DISPLAY_UNICODES, {'wght': (300, 500)})
