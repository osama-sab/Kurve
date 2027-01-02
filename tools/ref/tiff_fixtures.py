"""Images written by others, for tools/ref-test.mjs (FIJI_SPEC F.11): every way a TIFF keeps its values that Kurve reads, written by
tifffile (with imagecodecs) and by Pillow, and PNGs of every depth. The files go to tools/ref/tiff/, what each must read as into
fixtures/tiff.json: its series and every value, the top row first. Made images only: nobody's data.

    PYTHONPATH=<where tifffile, imagecodecs, numpy and pillow are> python3 tools/ref/tiff_fixtures.py
"""
import json, os, struct, zlib
import numpy as np, tifffile
from PIL import Image

here = os.path.dirname(os.path.abspath(__file__)); out = os.path.join(here, "tiff"); os.makedirs(out, exist_ok=True)
rng = np.random.default_rng(11); W, H = 23, 17; F = []


def img(dtype, lo, hi, shape=(H, W)):
    y, x = np.mgrid[0:shape[-2], 0:shape[-1]]
    base = (np.sin(x / 3.0) * np.cos(y / 4.0) + 1) / 2 + rng.random(shape) * 0.1
    v = lo + (hi - lo) * base / 1.1
    return v.astype(dtype)


def num(v):
    v = float(v)
    return None if v != v or v in (float("inf"), float("-inf")) else v


def add(name, planes, **want):      # planes: [channel][slice] -> 2D
    F.append(dict(file=name, values=[[[num(q) for q in np.asarray(p, dtype=np.float64).ravel()] for p in ch] for ch in planes], **want))


def tif(name, data, **k):
    tifffile.imwrite(os.path.join(out, name), data, **k)


# the kinds of value
for dt, lo, hi in [("uint8", 0, 255), ("int8", -128, 127), ("uint16", 0, 65535), ("int16", -32768, 32767), ("uint32", 0, 4294967295), ("int32", -2147483648, 2147483647), ("uint64", 0, 2**50), ("int64", -(2**50), 2**50), ("float16", -50, 1000), ("float32", -1e5, 3e7), ("float64", -1e-9, 2e-9)]:
    a = img(dt, lo, hi); tif(f"v-{dt}.tif", a, photometric="minisblack"); add(f"v-{dt}.tif", [[a]], n=1)
    b = img(dt, lo, hi); tif(f"v-{dt}-be.tif", b, photometric="minisblack", byteorder=">"); add(f"v-{dt}-be.tif", [[b]], n=1)
# the ways they are packed
for c in ("lzw", "zlib", "packbits"):
    a = img("uint16", 100, 4000); tif(f"c-{c}.tif", a, photometric="minisblack", compression=c, rowsperstrip=5); add(f"c-{c}.tif", [[a]], n=1)
    for p, dt, lo, hi in [(2, "uint8", 0, 255), (2, "uint16", 0, 60000), (2, "uint32", 0, 4e9), (3, "float32", -4, 9e4), (3, "float64", -4, 9e4), (3, "float16", -4, 900)]:
        if c == "packbits":
            continue
        a = img(dt, lo, hi); nm = f"c-{c}-p{p}-{dt}.tif"; tif(nm, a, photometric="minisblack", compression=c, predictor=p, rowsperstrip=7); add(nm, [[a]], n=1)
        a = img(dt, lo, hi); nm = f"c-{c}-p{p}-{dt}-be.tif"; tif(nm, a, photometric="minisblack", compression=c, predictor=p, byteorder=">"); add(nm, [[a]], n=1)
a = img("uint8", 0, 255, (90, 300)); a[20:60, 30:280] = 7; tif("c-lzw-long.tif", a, photometric="minisblack", compression="lzw"); add("c-lzw-long.tif", [[a]], n=1)
a = rng.integers(0, 256, (80, 400), dtype=np.uint8); tif("c-lzw-noise.tif", a, photometric="minisblack", compression="lzw", rowsperstrip=80); add("c-lzw-noise.tif", [[a]], n=1)
# tiles, with a rim past the image; a file of more than 4 GB's kind
a = img("uint16", 0, 9000, (37, 50)); tif("t-tiles.tif", a, photometric="minisblack", tile=(16, 32), compression="zlib", predictor=2); add("t-tiles.tif", [[a]], n=1)
a = img("float32", 0, 1, (37, 50)); tif("t-big.tif", a, photometric="minisblack", bigtiff=True, tile=(16, 16)); add("t-big.tif", [[a]], n=1)
a = img("uint16", 0, 900); tif("t-big-be.tif", a, photometric="minisblack", bigtiff=True, byteorder=">"); add("t-big-be.tif", [[a]], n=1)
# a few bits a value, as cameras of 10, 12 and 14 pack them
for bits in (1, 2, 4, 10, 12, 14):
    a = rng.integers(0, 2**bits, (H, W), dtype=np.uint16)
    rows = b"".join(int("".join(format(int(v), f"0{bits}b") for v in r).ljust(-(-W * bits // 8) * 8, "0"), 2).to_bytes(-(-W * bits // 8), "big") for r in a)
    tags = [(256, 3, 1, W), (257, 3, 1, H), (258, 3, 1, bits), (259, 3, 1, 1), (262, 3, 1, 1), (273, 4, 1, 8), (277, 3, 1, 1), (278, 3, 1, H), (279, 4, 1, len(rows))]
    at = 8 + len(rows) + (len(rows) & 1); f = struct.pack("<2sHI", b"II", 42, at) + rows + b"\0" * (len(rows) & 1) + struct.pack("<H", len(tags))
    for t, ty, n, v in tags: f += struct.pack("<HHI", t, ty, n) + (struct.pack("<HH", v, 0) if ty == 3 else struct.pack("<I", v))
    open(os.path.join(out, f"b-{bits}.tif"), "wb").write(f + struct.pack("<I", 0)); add(f"b-{bits}.tif", [[a]], n=1)
# colour: together, apart, a palette; white as zero
a = img("uint8", 0, 255, (3, H, W)); tif("k-rgb.tif", np.moveaxis(a, 0, -1), photometric="rgb"); add("k-rgb.tif", [[a[0]], [a[1]], [a[2]]], n=1, chan=["Red", "Green", "Blue"])
tif("k-rgb-apart.tif", a, photometric="rgb", planarconfig="separate"); add("k-rgb-apart.tif", [[a[0]], [a[1]], [a[2]]], n=1, chan=["Red", "Green", "Blue"])
b = img("uint16", 0, 65535, (4, H, W)); tif("k-rgba16.tif", np.moveaxis(b, 0, -1), photometric="rgb", compression="lzw", predictor=2, extrasamples=["unassalpha"]); add("k-rgba16.tif", [[b[0]], [b[1]], [b[2]]], n=1, chan=["Red", "Green", "Blue"])
p = Image.fromarray(img("uint8", 0, 200)).convert("P"); p.save(os.path.join(out, "k-palette.tif")); add("k-palette.tif", [[np.array(p)]], n=1)
a = img("uint8", 0, 255); tif("k-white0.tif", a, photometric="miniswhite"); add("k-white0.tif", [[a]], n=1, inv=True)
# ImageJ's stacks: slices, times, channels, all three; its pixel size, origin, spacing, range
res = (1 / 0.065, 1 / 0.065)
a = img("uint16", 0, 4000, (5, H, W)); tif("i-stack.tif", a, imagej=True, resolution=res, metadata={"axes": "ZYX", "unit": "um", "spacing": 0.3, "min": 50.0, "max": 3000.0, "Labels": [f"slice {k}" for k in "abcde"]}); add("i-stack.tif", [[a[k] for k in range(5)]], n=5, pw=0.065, unit="µm", dz=0.3, lo=50, hi=3000, label="slice c")
a = img("float32", 0, 1, (4, H, W)); tif("i-time.tif", a, imagej=True, resolution=res, metadata={"axes": "TYX", "unit": "um", "finterval": 2.5}); add("i-time.tif", [[a[k] for k in range(4)]], n=4, pw=0.065, unit="µm", dz=2.5)
a = img("uint16", 0, 4000, (2, 3, 2, H, W)); tif("i-hyper.tif", a, imagej=True, resolution=res, metadata={"axes": "TZCYX", "unit": "nm"}); add("i-hyper.tif", [[a[t, z, c] for t in range(2) for z in range(3)] for c in range(2)], n=6, pw=0.065, unit="nm", chan=["Channel 1", "Channel 2"])
a = img("uint8", 0, 255, (2, H, W)); tif("i-chan.tif", a, imagej=True, metadata={"axes": "CYX", "mode": "composite"}); add("i-chan.tif", [[a[0]], [a[1]]], n=1, pw=1, unit="", chan=["Channel 1", "Channel 2"])
# OME: another order of its images, its own sizes and names
a = img("uint16", 0, 4000, (2, 3, H, W)); tif("o-ome.ome.tif", a, ome=True, photometric="minisblack", metadata={"axes": "CZYX", "PhysicalSizeX": 0.11, "PhysicalSizeXUnit": "µm", "PhysicalSizeY": 0.12, "PhysicalSizeYUnit": "µm", "PhysicalSizeZ": 0.5, "PhysicalSizeZUnit": "µm", "Channel": {"Name": ["DAPI", "NV"]}}); add("o-ome.ome.tif", [[a[c, z] for z in range(3)] for c in range(2)], n=3, pw=0.11, ph=0.12, unit="µm", dz=0.5, chan=["DAPI", "NV"])
# a resolution that is a size, and one that is a print's
a = img("uint8", 0, 255); tif("r-cm.tif", a, photometric="minisblack", resolution=(40000, 40000), resolutionunit="CENTIMETER"); add("r-cm.tif", [[a]], n=1, pw=0.25, unit="µm")
a = img("uint8", 0, 255); tif("r-dpi.tif", a, photometric="minisblack", resolution=(300, 300), resolutionunit="INCH"); add("r-dpi.tif", [[a]], n=1, pw=1, unit="")
# several images of different sizes; a small copy beside the image
a, b = img("uint8", 0, 255), img("uint8", 0, 255, (9, 11))
with tifffile.TiffWriter(os.path.join(out, "s-sizes.tif")) as t: t.write(a, photometric="minisblack", metadata=None); t.write(b, photometric="minisblack", metadata=None)
add("s-sizes.tif", [[a]], n=1, note="1 image of another size")
with tifffile.TiffWriter(os.path.join(out, "s-thumb.tif")) as t: t.write(b, photometric="minisblack", subfiletype=1, metadata=None); t.write(a, photometric="minisblack", metadata=None)
add("s-thumb.tif", [[a]], n=1)
# Pillow's own, several pages
ims = [Image.fromarray(img("uint8", 0, 255)) for _ in range(3)]; ims[0].save(os.path.join(out, "p-pages.tif"), save_all=True, append_images=ims[1:], compression="tiff_lzw"); add("p-pages.tif", [[np.array(q) for q in ims]], n=3)
# PNG
for m, lo, hi, dt in [("L", 0, 255, "uint8"), ("I;16", 0, 65535, "uint16")]:
    a = img(dt, lo, hi); Image.fromarray(a).save(os.path.join(out, f"g-{dt}.png")); add(f"g-{dt}.png", [[a]], n=1)
a = img("uint8", 0, 255, (H, W)); c = np.stack([a, a[::-1], a[:, ::-1]], -1).copy(); Image.fromarray(c).save(os.path.join(out, "g-rgb.png"), optimize=True); add("g-rgb.png", [[c[..., 0]], [c[..., 1]], [c[..., 2]]], n=1, chan=["Red", "Green", "Blue"])
q = Image.fromarray(c).quantize(13); q.save(os.path.join(out, "g-palette.png")); qq = np.array(q.convert("RGB")); add("g-palette.png", [[qq[..., 0]], [qq[..., 1]], [qq[..., 2]]], n=1, chan=["Red", "Green", "Blue"])
b1 = (a > 120); Image.fromarray(b1).save(os.path.join(out, "g-1bit.png")); add("g-1bit.png", [[b1.astype(float)]], n=1)
# refused, by name
a = img("uint8", 0, 255, (32, 32)); R = []
for c, w in [("jpeg", "JPEG"), ("zstd", "Zstandard"), ("webp", "WebP"), ("jpeg2000", "JPEG 2000")]:
    d = np.stack([a] * 3, -1) if c == "webp" else a; tif(f"x-{c}.tif", d, compression=c, photometric="rgb" if c == "webp" else "minisblack"); R.append(dict(file=f"x-{c}.tif", says=w))
tif("x-complex.tif", a.astype(np.complex64), photometric="minisblack"); R.append(dict(file="x-complex.tif", says="complex"))
open(os.path.join(out, "x-short.tif"), "wb").write(open(os.path.join(out, "v-uint16.tif"), "rb").read()[:500]); R.append(dict(file="x-short.tif", says="early|damaged|cut"))
# Kurve's own stacks, as tifffile and Pillow read them: every value (the top row is the largest Y), the unit, the spacing, the slices' names
import subprocess, tempfile
with tempfile.TemporaryDirectory() as d:
    K = json.loads(subprocess.run(["node", os.path.join(here, "stack_write.mjs"), os.path.join(here, "..", "..", "kurve.html"), d], check=True, capture_output=True, text=True).stdout)
    W2 = {}
    for name, k in K.items():
        with tifffile.TiffFile(os.path.join(d, name + ".tif")) as t:
            a = t.asarray(); m = t.imagej_metadata; pg = t.pages[0]
            n = len(k["values"]); a = a.reshape(n, *a.shape[-2:])
            up = name != "t"   # t's Y falls with the row already
            want = np.array([[np.nan if v is None else v for v in z] for z in k["values"]], dtype=np.float32).reshape(a.shape)
            want = want[:, ::-1] if up else want
            assert np.array_equal(a, want, equal_nan=True), name
            r = pg.tags["XResolution"].value
            W2[name] = dict(sha=k["sha"], images=m["images"], pages=len(t.pages), axes=t.series[0].axes, unit=m.get("unit", ""), spacing=m.get("spacing"), finterval=m.get("finterval"), mode=m.get("mode"), pixel=r[1] / r[0], labels=m.get("Labels"))
        im = Image.open(os.path.join(d, name + ".tif")); assert im.n_frames == n
        for q in range(n): im.seek(q); assert np.array_equal(np.array(im), want[q], equal_nan=True), (name, q)
with open(os.path.join(here, "fixtures", "tiff.json"), "w") as f: json.dump(dict(by=f"tifffile {tifffile.__version__}, Pillow {Image.__version__}", files=F, refused=R, written=W2), f, separators=(",", ":"), ensure_ascii=False)
print(len(F), "files,", sum(os.path.getsize(os.path.join(out, n)) for n in os.listdir(out)) // 1000, "kB;", os.path.getsize(os.path.join(here, "fixtures", "tiff.json")) // 1000, "kB")
