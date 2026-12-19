"""ImageJ's Process › Binary on a mask (FIJI_SPEC F.3): the reference for Kurve's ijBinary, written again from ImageJ 1.54f's source
(read as text from its sources jar; ImageJ itself is not run here) with NumPy's float32 wherever Java computes in float and Python's
float where it computes in double, into fixtures/ij-binary.json.

  ij.process.ByteProcessor       filter(ERODE / DILATE) and filterEdge: the inner cells from a copy, the edge cells with
                                 getEdgePixel0 (background past the edge) or, eroding with Pad edges, getEdgePixel1 (objects)
  ij.process.BinaryProcessor     process(OUTLINE) over the inner cells only; skeletonize(foreground): the image padded by a cell of
                                 background when an object touches its edge, the border drawn in background, thin() with table
                                 until no cell goes, then with table2, passes counted on (even passes codes 1 and 3, odd 2 and 3)
  ij.plugin.filter.Binary        erode, dilate (iterations, count), open, close; fill (Landini's: FloodFiller.fill, 4-connected,
                                 from every edge cell of background, to 127, then 127 to background and the rest to objects);
                                 median: RankFilters' MEAN over the circle, (int)(v + 0.5f), then threshold(128, 255)
  ij.plugin.filter.EDM           makeFloatEDM (two passes down and two up, each line left to right and back, the nearest
                                 background point carried, distances squared in ints, (float), Float.MAX_VALUE first, sqrt);
                                 UEP, watershed and Voronoi through MaximumFinder with tolerance 0.5; the outputs Overwrite
                                 (ByteProcessor.setPixels: (byte)(f + 0.5f) clamped), 8-bit (create8BitImage over 0–255), 16-bit
                                 (convertFloatToShort over 0–65535), 32-bit
  ij.plugin.filter.MaximumFinder findMaxima: getSortedMaxPoints (with trueEdmHeight for an EDM), analyzeAndMarkMaxima, then for
                                 SINGLE_POINTS the MAX_POINT cells, or make8bit, cleanupMaxima, watershedSegment (the fate table,
                                 processLevel in the directions 7 3 1 5 0 4 2 6, the cells left over carried to the next level at an
                                 edge), cleanupExtraLines (not for an EDM), watershedPostProcess

Read as ImageJ's Outline is documented (a line one pixel wide inside each object). With Black background ImageJ's Binary.outline
inverts the image, outlines it and inverts it back; read as written, ByteProcessor's getPixelsCopy then hands BinaryProcessor the
undo snapshot taken before the inversion, which would put the line outside the objects. That reading could not be checked by
running ImageJ here; Kurve and this reference outline with the background 0 directly.

Outside ImageJ, for the masks with objects of 255 and no empty cell: SciPy's binary_erosion and binary_dilation with a 3 × 3
square (the border 0, or 1 for Pad edges), binary_fill_holes, the outline as the objects less their 3 × 3 erosion (the edge cells
kept), and distance_transform_edt, which ImageJ's EDM equals below 13 cells (its documentation's claim).

Each case is a matrix as Kurve holds it (z row by row from the least Y, X rising), turned into ImageJ's image (the top row the
largest Y). Results are mapped back the same way; an empty cell is read as background and given back empty.

Usage: PYREF=$SC/pyref python3.13 -I tools/ref/ij_binary.py   (writes fixtures/ij-binary.json)
"""
import os, sys, json, math
here = os.path.dirname(os.path.abspath(__file__))
if os.environ.get("PYREF"): sys.path.insert(0, os.environ["PYREF"])
import numpy as np
from scipy import ndimage
F = np.float32
FMAX = float(np.finfo(np.float32).max)

def to_image(z, nx, ny):
    """Kurve's z (row 0 the least Y) to ImageJ's pixels (row 0 the top, the largest Y); None stays None."""
    return [z[(ny - 1 - py) * nx + px] for py in range(ny) for px in range(nx)]

def back(img, nx, ny):
    return [img[(ny - 1 - r) * nx + c] for r in range(ny) for c in range(nx)]

# ---------------------------------------------------------------- ByteProcessor.filter (ERODE, DILATE)
def erode_dilate(pix, w, h, typ, count, background, pad):
    fg = 255 - background
    src = list(pix); out = list(pix)
    def edge_px(x, y):
        if (not pad and typ == "erode") or typ == "dilate":
            if x < 0 or x > w - 1 or y < 0 or y > h - 1: return background
        else:
            if x < 0 or x > w - 1 or y < 0 or y > h - 1: return fg
        return src[x + y * w]
    def cell(x, y, edge):
        if edge: g = edge_px
        else: g = lambda a, b: src[a + b * w]
        p = [g(x - 1, y - 1), g(x, y - 1), g(x + 1, y - 1), g(x - 1, y), g(x, y), g(x + 1, y), g(x - 1, y + 1), g(x, y + 1), g(x + 1, y + 1)]
        p5 = p[4]; others = p[:4] + p[5:]
        if typ == "erode":
            if p5 == background: return background
            c = sum(1 for q in others if q == background)
            return background if c >= count else fg
        else:
            if p5 == fg: return fg
            c = sum(1 for q in others if q == fg)
            return fg if c >= count else background
    if w == 1:
        for y in range(h): out[y * w] = cell(0, y, True)
        return out
    xmin, xmax, ymin, ymax = 1, w - 2, 1, h - 2
    for y in range(ymin, ymax + 1):
        for x in range(xmin, xmax + 1): out[x + y * w] = cell(x, y, False)
    # the edges, as filterEdge is called: left column, top row, right column, bottom row
    if xmin == 1:
        for y in range(h): out[y * w] = cell(0, y, True)
    if ymin == 1:
        for x in range(w): out[x] = cell(x, 0, True)
    if xmax == w - 2:
        for y in range(h): out[w - 1 + y * w] = cell(w - 1, y, True)
    if ymax == h - 2:
        for x in range(w): out[x + (h - 1) * w] = cell(x, h - 1, True)
    return out

# ---------------------------------------------------------------- BinaryProcessor
def outline(pix, w, h, fg):
    bg = 255 - fg; src = list(pix); out = list(pix)
    for y in range(1, h - 1):
        for x in range(1, w - 1):
            o = x + y * w; v = src[o]
            if v != bg:
                n = [src[o - w - 1], src[o - w], src[o - w + 1], src[o - 1], src[o + 1], src[o + w - 1], src[o + w], src[o + w + 1]]
                if not any(q == bg for q in n): v = bg
            out[o] = v
    return out

TABLE = [0,0,0,0,0,0,1,3,0,0,3,1,1,0,1,3,0,0,0,0,0,0,0,0,0,0,2,0,3,0,3,3,
         0,0,0,0,0,0,0,0,3,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,2,0,0,0,3,0,2,2,
         0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,
         2,0,0,0,0,0,0,0,2,0,0,0,2,0,0,0,3,0,0,0,0,0,0,0,3,0,0,0,3,0,2,0,
         0,0,3,1,0,0,1,3,0,0,0,0,0,0,0,1,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,1,
         3,1,0,0,0,0,0,0,0,0,0,0,0,0,0,0,2,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,
         2,3,1,3,0,0,1,3,0,0,0,0,0,0,0,1,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,
         2,3,0,1,0,0,0,1,0,0,0,0,0,0,0,0,3,3,0,1,0,0,0,0,2,2,0,0,2,0,0,0]
TABLE2 = [0,0,0,1,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,2,0,2,2,0,0,0,0,
          0,0,0,0,0,0,0,0,0,0,0,0,0,0,2,0,2,0,0,0,0,0,0,0,0,0,2,0,0,0,0,0,
          0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,
          0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,
          0,1,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,2,0,0,0,0,0,
          0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,2,0,0,0,0,0,0,0,
          0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,
          0,0,1,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0]

def skeletonize(pix, w, h, fg):
    bg = 255 - fg
    edge = any(pix[x] == fg or pix[x + (h - 1) * w] == fg for x in range(w)) or any(pix[y * w] == fg or pix[w - 1 + y * w] == fg for y in range(h))
    if edge:
        W, H = w + 2, h + 2; p = [bg] * (W * H)
        for y in range(h):
            for x in range(w): p[(y + 1) * W + x + 1] = pix[x + y * w]
    else:
        W, H = w, h; p = list(pix)
    # the border drawn in background
    for y in range(H): p[y * W] = bg; p[W - 1 + y * W] = bg
    for x in range(W): p[x] = bg; p[x + (H - 1) * W] = bg
    def thin(pss, table):
        c = list(p); removed = 0
        for y in range(1, H - 1):
            for x in range(1, W - 1):
                o = x + y * W; v = c[o]
                if v != bg:
                    idx = 0
                    if c[o - W - 1] != bg: idx |= 1
                    if c[o - W] != bg: idx |= 2
                    if c[o - W + 1] != bg: idx |= 4
                    if c[o + 1] != bg: idx |= 8
                    if c[o + W + 1] != bg: idx |= 16
                    if c[o + W] != bg: idx |= 32
                    if c[o + W - 1] != bg: idx |= 64
                    if c[o - 1] != bg: idx |= 128
                    code = table[idx]
                    if pss & 1 == 1:
                        if code in (2, 3): v = bg; removed += 1
                    else:
                        if code in (1, 3): v = bg; removed += 1
                p[o] = v
        return removed
    pss = 0
    while True:
        r = thin(pss, TABLE); pss += 1; r += thin(pss, TABLE); pss += 1
        if r <= 0: break
    while True:
        r = thin(pss, TABLE2); pss += 1; r += thin(pss, TABLE2); pss += 1
        if r <= 0: break
    if edge: return [p[(y + 1) * W + x + 1] for y in range(h) for x in range(w)]
    return p

def fill_holes(pix, w, h, fg):
    bg = 255 - fg; p = list(pix)
    def flood(x0, y0):   # FloodFiller.fill: 4-connected, the colour at the start replaced by 127
        if p[x0 + y0 * w] != bg: return
        st = [(x0, y0)]
        while st:
            x, y = st.pop()
            if p[x + y * w] != bg: continue
            p[x + y * w] = 127
            for a, b in ((x - 1, y), (x + 1, y), (x, y - 1), (x, y + 1)):
                if 0 <= a < w and 0 <= b < h and p[a + b * w] == bg: st.append((a, b))
    for y in range(h):
        flood(0, y); flood(w - 1, y)
    for x in range(w):
        flood(x, 0); flood(x, h - 1)
    return [bg if q == 127 else fg for q in p]

# ---------------------------------------------------------------- RankFilters' MEAN on a byte image, for Binary's median
def line_radii(radius):
    if 1.5 <= radius < 1.75: radius = 1.75
    elif 2.5 <= radius < 2.85: radius = 2.85
    r2 = int(radius * radius) + 1
    kR = int(math.sqrt(r2 + 1e-10)); kH = 2 * kR + 1
    k = [0] * (2 * kH + 2); k[2 * kR] = -kR; k[2 * kR + 1] = kR; n = 2 * kR + 1
    for y in range(1, kR + 1):
        dx = int(math.sqrt(r2 - y * y + 1e-10))
        k[2 * (kR - y)] = -dx; k[2 * (kR - y) + 1] = dx; k[2 * (kR + y)] = -dx; k[2 * (kR + y) + 1] = dx; n += 4 * dx + 2
    k[-2] = n; k[-1] = kR
    return k

def median_binary(pix, w, h, radius):
    """RankFilters.rank(ip, radius, MEAN) on 0 and 255, then threshold(128, 255). The mean of the circle (the edges' cells repeated,
    as RankFilters reads lines past the image) is a sum of 0s and 255s over the count, which double arithmetic gives exactly; it
    is rounded as written ((int)(float mean + 0.5f)). The sums in RankFilters run over the lines' ends and starts, in doubles, of
    whole multiples of 255: no rounding is possible, so the mean is (255·k)/n in double, then (float)."""
    k = line_radii(radius); kR = k[-1]; n = k[-2]
    out = [0] * (w * h)
    at = lambda x, y: pix[min(max(y, 0), h - 1) * w + min(max(x, 0), w - 1)]
    for y in range(h):
        for x in range(w):
            s = 0.0
            for j in range(2 * kR + 1):
                dy = j - kR; a, b = k[2 * j], k[2 * j + 1]
                for dx in range(a, b + 1): s += at(x + dx, y + dy)
            mean = F(s / n)
            v = int(F(mean + F(0.5))) & 255
            out[x + y * w] = 255 if 128 <= v <= 255 else 0
    return out

# ---------------------------------------------------------------- EDM
NO_POINT = -1
def make_float_edm(pix, w, h, bgv):
    f = [F(0)] * (w * h)
    for i in range(w * h):
        if pix[i] != bgv: f[i] = F(FMAX)
    bufs = [[NO_POINT] * w, [NO_POINT] * w]
    def min_dist2(points, p_prev, p_diag, x, y, dist_sqr):
        p0 = points[x]; nearest = p0
        if p0 != NO_POINT:
            x0 = p0 & 0xffff; y0 = (p0 >> 16) & 0xffff
            d = (x - x0) * (x - x0) + (y - y0) * (y - y0)
            if d < dist_sqr: dist_sqr = d
        if p_diag != p0 and p_diag != NO_POINT:
            x1 = p_diag & 0xffff; y1 = (p_diag >> 16) & 0xffff
            d = (x - x1) * (x - x1) + (y - y1) * (y - y1)
            if d < dist_sqr: nearest = p_diag; dist_sqr = d
        if p_prev != p_diag and p_prev != NO_POINT:
            x1 = p_prev & 0xffff; y1 = (p_prev >> 16) & 0xffff
            d = (x - x1) * (x - x1) + (y - y1) * (y - y1)
            if d < dist_sqr: nearest = p_prev; dist_sqr = d
        points[x] = nearest
        return F(dist_sqr)
    def edm_line(y):
        points = bufs[0]; p_prev = NO_POINT; p_diag = NO_POINT; off = y * w
        for x in range(w):
            nd = points[x]
            if pix[off] == bgv: points[x] = x | (y << 16)
            else:
                d2 = min_dist2(points, p_prev, p_diag, x, y, 2147483647)
                if f[off] > d2: f[off] = d2
            p_prev = points[x]; p_diag = nd; off += 1
        off -= 1; points = bufs[1]; p_prev = NO_POINT; p_diag = NO_POINT
        for x in range(w - 1, -1, -1):
            nd = points[x]
            if pix[off] == bgv: points[x] = x | (y << 16)
            else:
                d2 = min_dist2(points, p_prev, p_diag, x, y, 2147483647)
                if f[off] > d2: f[off] = d2
            p_prev = points[x]; p_diag = nd; off -= 1
    for y in range(h): edm_line(y)
    bufs = [[NO_POINT] * w, [NO_POINT] * w]
    for y in range(h - 1, -1, -1): edm_line(y)
    return [F(0) if v <= 0 else F(math.sqrt(float(v))) for v in f]

# ---------------------------------------------------------------- MaximumFinder
MAXIMUM, LISTED, PROCESSED, MAX_AREA, EQUAL, MAX_POINT, ELIMINATED = 1, 2, 4, 8, 16, 32, 64
DXO = [0, 1, 1, 1, 0, -1, -1, -1]; DYO = [-1, -1, 0, 1, 1, 1, 0, -1]
SQRT2 = F(1.4142135624)

def java_int(v):
    v = float(v)
    if v != v: return 0
    if v >= 2147483647: return 2147483647
    if v <= -2147483648: return -2147483648
    return int(v)

def java_round(v):
    """Math.round(double): the nearest whole number, a half up (Java 7 on, as JavaScript's)."""
    if v != v: return 0
    r = math.floor(v)
    return r + 1 if v - r >= 0.5 else r

def find_maxima(ip, w, h, tolerance, segmented, is_edm):
    dir_off = [-w, -w + 1, 1, w + 1, w, w - 1, -1, -w - 1]
    def within(x, y, d):
        return [y > 0, x < w - 1 and y > 0, x < w - 1, x < w - 1 and y < h - 1, y < h - 1, x > 0 and y < h - 1, x > 0, x > 0 and y > 0][d]
    def true_edm(x, y):
        o = x + y * w; v = ip[o]
        if x == 0 or y == 0 or x == w - 1 or y == h - 1 or v == 0: return v
        true_h = F(v + F(F(0.5) * SQRT2)); ridge = False
        for d in range(4):
            d2 = (d + 4) % 8; v1 = ip[o + dir_off[d]]; v2 = ip[o + dir_off[d2]]
            if v >= v1 and v >= v2: ridge = True; hh = F(F(v1 + v2) / F(2))
            else: hh = min(v1, v2)
            hh = F(hh + (F(1) if d % 2 == 0 else SQRT2))
            if true_h > hh: true_h = hh
        return true_h if ridge else v
    types = [0] * (w * h)
    gmin = F(FMAX); gmax = F(-FMAX)
    for v in ip:
        if gmin > v: gmin = v
        if gmax < v: gmax = v
    possible = gmax > gmin
    maxpoints = []
    if possible:
        for y in range(h):
            for x in range(w):
                i = x + y * w; v = ip[i]; vt = true_edm(x, y) if is_edm else v
                if v == gmin: continue
                inner = y != 0 and y != h - 1 and x != 0 and x != w - 1; is_max = True
                for d in range(8):
                    if inner or within(x, y, d):
                        vn = ip[i + dir_off[d]]; vnt = true_edm(x + DXO[d], y + DYO[d]) if is_edm else vn
                        if vn > v and vnt > vt: is_max = False; break
                if is_max: types[i] = MAXIMUM
        vfac = F(2e9 / float(F(gmax - gmin)))
        for y in range(h):
            for x in range(w):
                p = x + y * w
                if types[p] == MAXIMUM:
                    fv = true_edm(x, y) if is_edm else ip[p]
                    maxpoints.append((java_int(F(F(fv - gmin) * vfac)), p))
        maxpoints.sort()
    mse = F(F(1.1) * (F(SQRT2 / F(2)) if is_edm else F(F(gmax - gmin) / F(2e9))))
    tolf = F(tolerance)
    plist = [0] * (w * h)
    for k in range(len(maxpoints) - 1, -1, -1):
        off0 = maxpoints[k][1]
        if types[off0] & PROCESSED: continue
        x0 = off0 % w; y0 = off0 // w; v0 = true_edm(x0, y0) if is_edm else ip[off0]
        while True:
            plist[0] = off0; types[off0] |= EQUAL | LISTED; ln = 1; li = 0
            sort_err = False; max_possible = True; xe = float(x0); ye = float(y0); ne = 1
            while True:
                off = plist[li]; x = off % w; y = off // w
                inner = y != 0 and y != h - 1 and x != 0 and x != w - 1
                for d in range(8):
                    o2 = off + dir_off[d]
                    if (inner or within(x, y, d)) and (types[o2] & LISTED) == 0:
                        if is_edm and ip[o2] <= 0: continue
                        if types[o2] & PROCESSED: max_possible = False; break
                        x2 = x + DXO[d]; y2 = y + DYO[d]; v2 = true_edm(x2, y2) if is_edm else ip[o2]
                        if v2 > F(v0 + mse): max_possible = False; break
                        elif v2 >= F(v0 - tolf):
                            if v2 > v0: sort_err = True; off0 = o2; v0 = v2; x0 = x2; y0 = y2
                            plist[ln] = o2; ln += 1; types[o2] |= LISTED
                            if v2 == v0: types[o2] |= EQUAL; xe += x2; ye += y2; ne += 1
                li += 1
                if li >= ln: break
            if sort_err:
                for j in range(ln): types[plist[j]] = 0
            else:
                reset = ~(LISTED if max_possible else (LISTED | EQUAL)); xe /= ne; ye /= ne
                best = 1e20; ni = 0
                for j in range(ln):
                    off = plist[j]; x = off % w; y = off // w
                    types[off] &= reset; types[off] |= PROCESSED
                    if max_possible:
                        types[off] |= MAX_AREA
                        if types[off] & EQUAL:
                            d2 = (xe - x) * (xe - x) + (ye - y) * (ye - y)
                            if d2 < best: best = d2; ni = j
                if max_possible: types[plist[ni]] |= MAX_POINT
            if not sort_err: break
    if not maxpoints: types = [PROCESSED | MAX_AREA] * (w * h)
    if not segmented: return [255 if t & MAX_POINT else 0 for t in types]
    # make8bit
    if is_edm: thr = 0.5; min_value = 1.0
    else: thr = None; min_value = float(gmin)
    offset = min_value - (float(gmax) - min_value) * (1.0 / 253 / 2 - 1e-6)
    factor = 253 / (float(gmax) - min_value) if float(gmax) != min_value else math.inf
    if is_edm and factor > 1: factor = 1.0
    px = [0] * (w * h)
    for i in range(w * h):
        raw = float(ip[i])
        if thr is not None and raw < thr: px[i] = 0
        elif types[i] & MAX_AREA: px[i] = 255
        else:
            v = 1 + java_round((raw - offset) * factor)
            px[i] = 1 if v < 1 else (v if v <= 254 else 254)
    # cleanupMaxima
    for k in range(len(maxpoints) - 1, -1, -1):
        off0 = maxpoints[k][1]
        if types[off0] & (MAX_AREA | ELIMINATED): continue
        level = px[off0]; lo = level + 1
        plist[0] = off0; types[off0] |= LISTED; ln = 1; last = 1; saddle = False
        while not saddle and lo > 0:
            lo -= 1; last = ln; li = 0
            while True:
                off = plist[li]; x = off % w; y = off // w
                inner = y != 0 and y != h - 1 and x != 0 and x != w - 1
                for d in range(8):
                    o2 = off + dir_off[d]
                    if (inner or within(x, y, d)) and (types[o2] & LISTED) == 0:
                        if (types[o2] & MAX_AREA) or ((types[o2] & ELIMINATED) and px[o2] >= lo): saddle = True; break
                        elif px[o2] >= lo and not (types[o2] & ELIMINATED):
                            plist[ln] = o2; ln += 1; types[o2] |= LISTED
                if saddle: break
                li += 1
                if li >= ln: break
        for j in range(ln): types[plist[j]] &= ~LISTED
        for j in range(last): px[plist[j]] = lo; types[plist[j]] |= ELIMINATED
    # watershedSegment
    hist = [0] * 256
    for v in px: hist[v] += 1
    coords = [0] * (w * h); level_start = [0] * 256; highest = 0; off = 0
    for v in range(1, 255):
        level_start[v] = off; off += hist[v]
        if hist[v] > 0: highest = v
    level_off = [0] * (highest + 1)
    for i in range(w * h):
        v = px[i]
        if 0 < v < 255: coords[level_start[v] + level_off[v]] = i; level_off[v] += 1
    table = [0] * 256
    for item in range(256):
        s = [(item >> i) & 1 == 1 for i in range(8)]
        for i in range(8):
            if s[(i + 4) % 8]: table[item] |= 1 << i
        for i in range(0, 8, 2):
            if s[i]: s[(i + 1) % 8] = True; s[(i + 7) % 8] = True
        tr = sum(1 for i in range(8) if s[i] != s[(i + 1) % 8])
        if tr >= 4: table[item] = 0
    def process_level(pss, start, npts):
        changed = []; nun = 0
        for i in range(npts):
            o = coords[start + i]; x = o % w; y = o // w; idx = 0
            if y > 0 and px[o - w] == 255: idx ^= 1
            if x < w - 1 and y > 0 and px[o - w + 1] == 255: idx ^= 2
            if x < w - 1 and px[o + 1] == 255: idx ^= 4
            if x < w - 1 and y < h - 1 and px[o + w + 1] == 255: idx ^= 8
            if y < h - 1 and px[o + w] == 255: idx ^= 16
            if x > 0 and y < h - 1 and px[o + w - 1] == 255: idx ^= 32
            if x > 0 and px[o - 1] == 255: idx ^= 64
            if x > 0 and y > 0 and px[o - w - 1] == 255: idx ^= 128
            m = 1 << pss
            if table[idx] & m == m: changed.append(o)
            else: coords[start + nun] = o; nun += 1
        for o in changed: px[o] = 255
        return len(changed)
    seq = [7, 3, 1, 5, 0, 4, 2, 6]
    for level in range(highest, 0, -1):
        remaining = hist[level]; idle = 0
        while remaining > 0 and idle < 8:
            di = 0
            while True:
                n = process_level(seq[di % 8], level_start[level], remaining)
                remaining -= n
                if n > 0: idle = 0
                di += 1
                if not remaining > 0: break
                cont = idle < 8; idle += 1
                if not cont: break
        if remaining > 0 and level > 1:
            nxt = level
            while True:
                nxt -= 1
                if not (nxt > 1 and hist[nxt] == 0): break
            if nxt > 0:
                ne_ = level_start[nxt] + hist[nxt]; p = level_start[level]
                for i in range(remaining):
                    o = coords[p]; x = o % w; y = o // w; add = False
                    if x == 0 or y == 0 or x == w - 1 or y == h - 1: add = True
                    else:
                        for d in range(8):
                            if within(x, y, d) and px[o + dir_off[d]] == 0: add = True; break
                    if add: coords[ne_] = o; ne_ += 1
                    p += 1
                hist[nxt] = ne_ - level_start[nxt]
    if not is_edm:   # cleanupExtraLines
        def n_radii(x, y):
            o = x + y * w; cnt = 0; prev = True; first = True
            inner = y != 0 and y != h - 1 and x != 0 and x != w - 1
            for d in range(8):
                ps = prev
                if inner or within(x, y, d):
                    is_set = px[o + dir_off[d]] != 255
                    if d & 1 == 0: ps = is_set
                    elif not is_set: ps = False
                else: ps = True
                if ps and not prev: cnt += 1
                prev = ps
                if d == 0: first = ps
            if first and not prev: cnt += 1
            return cnt
        def remove_line(x, y):
            px[x + w * y] = 255
            while True:
                cont = False; inner = y != 0 and y != h - 1 and x != 0 and x != w - 1
                for d in range(0, 8, 2):
                    if inner or within(x, y, d):
                        v = px[x + w * y + dir_off[d]]
                        if v != 255 and v != 0:
                            nr = n_radii(x + DXO[d], y + DYO[d])
                            if nr <= 1:
                                x += DXO[d]; y += DYO[d]; px[x + w * y] = 255; cont = nr == 1; break
                if not cont: break
        for y in range(h):
            for x in range(w):
                v = px[x + y * w]
                if v != 255 and v != 0:
                    nr = n_radii(x, y)
                    if nr == 0: px[x + y * w] = 255
                    elif nr == 1: remove_line(x, y)
    return [0 if v < 255 else 255 for v in px]

def edm_out(e, kind):
    e = F(e)
    if kind == "32": return float(e)
    if kind == "16":
        x = float(e); x = 0.0 if x < 0 else (65535.0 if x > 65535 else x); return int(x + 0.5)
    if kind == "8":
        x = float(e); x = 0.0 if x < 0 else x; iv = int(x * (255.0 / 255.0) + 0.5); return 255 if iv > 255 else iv
    v = F(e + F(0.5)); v = F(0) if v < 0 else (F(255) if v > 255 else v); return int(v)

def binary_op(z, nx, ny, p):
    img = to_image(z, nx, ny); w, h = nx, ny
    fg = 0 if p.get("black") is False else 255; bg = 255 - fg
    pix = [bg if q is None else int(q) for q in img]
    op = p["op"]; it = p.get("iter", 1); cn = p.get("count", 1); pad = bool(p.get("pad"))
    def rep(a, typ):
        for _ in range(it): a = erode_dilate(a, w, h, typ, cn, bg, pad)
        return a
    E = None; r = None
    if op == "erode": r = rep(pix, "erode")
    elif op == "dilate": r = rep(pix, "dilate")
    elif op == "open": r = rep(rep(pix, "erode"), "dilate")
    elif op == "close": r = rep(rep(pix, "dilate"), "erode")
    elif op == "median": r = median_binary(pix, w, h, p["radius"])
    elif op == "outline": r = outline(pix, w, h, fg)
    elif op == "fill": r = fill_holes(pix, w, h, fg)
    elif op == "skel": r = skeletonize(pix, w, h, fg)
    elif op == "edm": E = make_float_edm(pix, w, h, bg)
    elif op == "uep":
        E = make_float_edm(pix, w, h, bg); m = find_maxima(E, w, h, 0.5, False, True)
        E = [e if m[i] != 0 else F(0) for i, e in enumerate(E)]
    elif op == "watershed":
        m = find_maxima(make_float_edm(pix, w, h, bg), w, h, 0.5, True, True)
        r = [fg if q == 255 else bg for q in m]
    elif op == "voronoi":
        E = make_float_edm(pix, w, h, fg); neg = [F(-e) for e in E]
        m = find_maxima(neg, w, h, 0.5, True, False)
        E = [F(0) if m[i] == 255 else F(-neg[i]) for i in range(w * h)]
    if E is not None: out = [edm_out(e, p.get("out", "overwrite")) for e in E]
    else: out = r
    res = [None if img[i] is None else out[i] for i in range(w * h)]
    return back(res, nx, ny)

# ---------------------------------------------------------------- the cases
def disc_mask(nx, ny, discs, rings=(), lines=(), dots=()):
    img = [0] * (nx * ny)
    for (cx, cy, r) in discs:
        for y in range(ny):
            for x in range(nx):
                if (x - cx) ** 2 + (y - cy) ** 2 <= r * r: img[y * nx + x] = 255
    for (cx, cy, r0, r1) in rings:
        for y in range(ny):
            for x in range(nx):
                d = (x - cx) ** 2 + (y - cy) ** 2
                if r0 * r0 <= d <= r1 * r1: img[y * nx + x] = 255
    for (x0, y0, x1, y1) in lines:
        n = max(abs(x1 - x0), abs(y1 - y0))
        for k in range(n + 1):
            x = round(x0 + (x1 - x0) * k / n); y = round(y0 + (y1 - y0) * k / n); img[y * nx + x] = 255
    for (x, y) in dots: img[y * nx + x] = 255
    return back(img, nx, ny)   # given as ImageJ's image, kept as Kurve's z

def blobs(nx, ny, seed, level=0.55, sigma=3.0):
    rng = np.random.default_rng(seed); a = ndimage.gaussian_filter(rng.random((ny, nx)), sigma)
    a = (a - a.min()) / (a.max() - a.min())
    img = [255 if q > level else 0 for q in a.reshape(-1)]
    return back(img, nx, ny)

def main():
    cases = []
    OPS = [{"op": "erode"}, {"op": "erode", "iter": 2, "count": 3, "pad": True}, {"op": "erode", "count": 8}, {"op": "dilate"},
           {"op": "dilate", "iter": 3, "count": 2}, {"op": "open"}, {"op": "open", "iter": 2, "pad": True}, {"op": "close"},
           {"op": "close", "count": 4, "pad": True}, {"op": "median", "radius": 2}, {"op": "median", "radius": 3}, {"op": "median", "radius": 0.5},
           {"op": "outline"}, {"op": "fill"}, {"op": "skel"},
           {"op": "edm", "out": "32"}, {"op": "edm", "out": "overwrite"}, {"op": "edm", "out": "8"}, {"op": "edm", "out": "16"},
           {"op": "uep", "out": "32"}, {"op": "uep", "out": "overwrite"}, {"op": "watershed"}, {"op": "voronoi", "out": "32"}, {"op": "voronoi", "out": "overwrite"}]
    def case(name, nx, ny, z, ops=OPS, black=True):
        c = {"name": name, "nx": nx, "ny": ny, "z": z, "ops": [], "want": []}
        for p in ops:
            q = dict(p)
            if not black: q["black"] = False
            c["ops"].append(q); c["want"].append(binary_op(z, nx, ny, q))
        cases.append(c); print(name, len(c["ops"]), "operations", file=sys.stderr)
    zd = disc_mask(48, 32, [(9, 9, 6), (19, 9, 6), (36, 8, 5), (40, 25, 8), (0, 28, 4)], rings=[(14, 24, 3, 6)], lines=[(26, 14, 34, 30)], dots=[(46, 1), (30, 3)])
    case("discs 48 × 32", 48, 32, zd)
    case("discs, black background off", 48, 32, [None if q is None else 255 - q for q in zd], black=False)
    case("blobs 64 × 64", 64, 64, blobs(64, 64, 11))
    case("blobs 61 × 47", 61, 47, blobs(61, 47, 12, level=0.5, sigma=2.0))
    zp = disc_mask(40, 30, [(8, 8, 1), (30, 6, 2)], dots=[(15, 22), (33, 25), (3, 27), (20, 12)])
    case("points 40 × 30", 40, 30, zp)
    # touching discs of several sizes in a row, for the watershed
    case("chain 70 × 24", 70, 24, disc_mask(70, 24, [(8, 12, 7), (20, 12, 6), (31, 12, 6), (43, 11, 8), (57, 13, 7)]))
    zh = list(zd); rng = np.random.default_rng(5)
    for i in rng.choice(48 * 32, 30, replace=False): zh[int(i)] = None
    case("discs with empty cells", 48, 32, zh)
    small = [{"op": o} for o in ("erode", "dilate", "open", "close", "outline", "fill", "skel", "watershed")] + [{"op": "edm", "out": "32"}, {"op": "uep", "out": "32"}, {"op": "voronoi", "out": "32"}, {"op": "median", "radius": 1}]
    case("a column 1 × 9", 1, 9, [0, 255, 255, 255, 0, 255, 0, 255, 255], small)
    case("a row 9 × 1", 9, 1, [255, 255, 0, 255, 255, 255, 0, 0, 255], small)
    case("2 × 2", 2, 2, [255, 255, 0, 255], small)
    case("3 × 3 full", 3, 3, [255] * 9, small)
    case("all objects 8 × 6", 8, 6, [255] * 48, small + [{"op": "edm", "out": "overwrite"}, {"op": "edm", "out": "16"}])
    case("no objects 8 × 6", 8, 6, [0] * 48, small)
    # Outside ImageJ, on the masks with objects of 255 and no empty cell
    sc = []
    for c in cases:
        if any(q is None for q in c["z"]) or c["ops"][0].get("black") is False or c["nx"] < 3 or c["ny"] < 3: continue
        nx, ny = c["nx"], c["ny"]; a = np.array([q == 255 for q in to_image(c["z"], nx, ny)]).reshape(ny, nx)
        sq = np.ones((3, 3), bool)
        er = ndimage.binary_erosion(a, sq, border_value=0); erp = ndimage.binary_erosion(a, sq, border_value=1)
        di = ndimage.binary_dilation(a, sq, border_value=0); fi = ndimage.binary_fill_holes(a)
        ol = a & ~ndimage.binary_erosion(a, sq, border_value=1)
        ol[0, :] = a[0, :]; ol[-1, :] = a[-1, :]; ol[:, 0] = a[:, 0]; ol[:, -1] = a[:, -1]
        edt = ndimage.distance_transform_edt(a)
        tz = lambda m: back([255 if q else 0 for q in m.reshape(-1)], nx, ny)
        sc.append({"name": c["name"], "nx": nx, "ny": ny, "z": c["z"], "erode": tz(er), "erodePad": tz(erp), "dilate": tz(di), "fill": tz(fi), "outline": tz(ol),
                   "edt": back([float(q) for q in edt.reshape(-1)], nx, ny) if not a.all() else None})   # no background: no distance to it
    out = {"about": "ImageJ 1.54f's Process › Binary on masks, written again from its source (tools/ref/ij_binary.py); SciPy's binary morphology, hole filling and exact distance transform beside",
           "cases": cases, "scipy": sc}
    with open(os.path.join(here, "fixtures", "ij-binary.json"), "w") as f: json.dump(out, f, separators=(",", ":"))
    print("wrote", os.path.join(here, "fixtures", "ij-binary.json"), file=sys.stderr)

if __name__ == "__main__":
    main()
