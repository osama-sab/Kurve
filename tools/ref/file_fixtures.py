"""Instruments' files for the import (FILES_SPEC decision 7), and what each must read as.

  python3 file_fixtures.py --cut DIR   cuts the real files out of a folder of downloads into files/ (done once; DIR/<Zenodo id>/<n>)
  python3 file_fixtures.py             writes the files made in their makers' forms into files/made/, and fixtures/files.json

What a file must read as does not come from Kurve: a real file is read here by a few lines written for its own format, and a
made file's fields are the ones it was written from. files/SOURCES.md says where each real file is from and its licence."""
import csv, io, json, math, os, re, sys

HERE = os.path.dirname(os.path.abspath(__file__)); OUT = os.path.join(HERE, "files"); MADE = os.path.join(OUT, "made")
rd = lambda n, enc="utf-8": open(os.path.join(OUT, n), encoding=enc, newline="").read().replace("\r\n", "\n").rstrip("\r")

# ---- the real files, cut: whole headers and logs, a few rows of each table ----
def cut(D):
    b = lambda p: open(os.path.join(D, p), "rb").read()
    def rows(p, name, keep, start, end=None, every=1):      # the lines before `start`, `keep` rows of the table, the lines from `end`
        L = b(p).split(b"\n"); end = len(L) if end is None else end
        open(os.path.join(OUT, name), "wb").write(b"\n".join(L[:start] + L[start:end][::every][:keep] + L[end:]))
    at = lambda p, s: next(i for i, l in enumerate(b(p).split(b"\n")) if l.startswith(s))
    rows("11143059/001.txt", "bwtek-raman.txt", 30, 89)
    p = "4405209/001.csv"; L = b(p).split(b"\n"); e = next(i for i in range(2, len(L)) if not L[i].strip()); rows(p, "cary-uvvis.csv", 25, 2, e)
    p = "7684265/001.csv"; L = b(p).split(b"\n"); e = next(i for i in range(3, len(L)) if not L[i].strip())
    five = lambda l: b",".join(l.rstrip(b"\r").split(b",")[:5]); logs = b"\n".join(L[e:]); at5 = logs.index(b"\n" + L[1].split(b",")[5] + b"\n") if b"\n" + L[1].split(b",")[5] + b"\n" in logs else logs.index(b"\n" + L[1].split(b",")[5])
    open(os.path.join(OUT, "cary-eclipse.csv"), "wb").write(b"\n".join([L[0]] + [five(l) for l in L[1:23]]) + b"\n" + logs[:at5])
    for a, n in (("16990523/004.ras", "rigaku.ras"), ("16990523/001.asc", "rigaku.asc"), ("4629592/001.txt", "witec-information.txt"), ("7245929/002.txt", "particle-sizer.csv"), ("4749662/001.txt", "origin-tiers.txt"), ("4749662/002.txt", "origin-tiers-2.txt")):
        open(os.path.join(OUT, n), "wb").write(b(a))
    rows("7245929/007.dta", "gamry.dta", 40, 61)
    rows("8400221/001.mpt", "biologic.mpt", 12, 71)
    rows("13860127/001.txt", "labram-notes.txt", 30, 7); rows("21444274/002.txt", "labspec.txt", 30, 13)
    rows("18522088/003.xy", "bruker.xy", 30, 1); rows("6780029/001.asc", "heka.asc", 30, 3)
    rows("23552665/004.csv", "reflectance-tiers.csv", 30, 3); rows("21018471/001.uxd", "bruker.uxd", 12, at("21018471/001.uxd", b"_COUNTS") + 1)
    for n, a in (("cary-uvvis.csv", rb"Desktop\\(Andrea|Ilenia)"), ("cary-eclipse.csv", rb"Desktop\\Andrea")):      # people's names in the files' paths
        q = os.path.join(OUT, n); s = open(q, "rb").read(); open(q, "wb").write(re.sub(a, lambda m: m[0].split(b"\\")[0] + b"\\user", s))
    L = b("24013600/002.txt").split(b"\n"); open(os.path.join(OUT, "spectrasuite-times.txt"), "wb").write(b"\n".join(b"\t".join(l.rstrip(b"\r").split(b"\t")[:9]) for l in L[:31]) + b"\n")

# ---- reading them, each by its own format ----
num = lambda s: float(s.replace(",", "."))
def spot(t, i, j): return t[i][j]
def table(lines, sep=None, dec="."):
    out = []
    for l in lines:
        c = [s.strip() for s in (l.split(sep) if sep else l.split())]
        out.append([None if s == "" else float(s.replace(",", ".") if dec == "," else s) for s in c])
    return out
def case(f, enc, names, tab, meta, notes=None, cols=None, roles=None, other=0):
    n = max(len(r) for r in tab); w = [r + [None] * (n - len(r)) for r in tab]
    return dict(file=f, enc=enc, names=names, rows=len(w), first=w[0], last=w[-1], meta=meta, notes=notes, cols={str(k): v for k, v in (cols or {}).items()}, roles=roles, other=other)
def real():
    C = []
    # B&W Tek: "name;value" lines, the names, the table with a decimal comma; an empty value is no field.
    L = rd("bwtek-raman.txt").split("\n"); i = next(k for k, l in enumerate(L) if l.startswith("Pixel;"))
    m = {a.strip(): v.strip() for a, v in (l.split(";", 1) for l in L[:i]) if v.strip()}; un = {"Irradiance (lumen) #1": None}
    nm = [[c, ""] for c in L[i].split(";")]
    C.append(case("bwtek-raman.txt", "utf-8", nm, table([l for l in L[i + 1:] if l], ";", ","), m, roles="d,x,d,d,y,d,y,y,d,d,d,y"))
    # Cary (UV-Vis): the samples over "Wavelength (nm),Abs" pairs, then a log for each sample, headed by its name twice.
    def cary(f, samples, tab, names, col):
        L = rd(f, "utf-8").split("\n"); e = next(k for k in range(3, len(L)) if not L[k].strip()); P = {s: ({}, []) for s in samples}; cur = None
        for l in L[e:]:
            t = l.strip().rstrip(","); s = re.sub(r"\s+", " ", t)
            if not t or s.startswith("End Method"): continue
            if s in P: cur = P[s]; continue
            m = re.match(r"<(.+?)>\s*,\s*(.*)$", t) or re.match(r"(\S.*?)\s{3,}([^\s:].*)$", t) or re.match(r"([^:]*?[A-Za-z])\s*:(?!\\)\s*(.*)$", t)
            if not m:
                if s not in ("Comments",): cur[1].append(s)
                continue
            k, v = re.sub(r"\s+", " ", m[1]), m[2].strip()
            if not v: continue
            if v in [cur[0].get(k if q == 1 else f"{k} ({q})") for q in range(1, 9)]: continue
            q = 1
            while (k if q == 1 else f"{k} ({q})") in cur[0]: q += 1
            cur[0][k if q == 1 else f"{k} ({q})"] = v
        A = [P[s] for s in samples]; every = {k: v for k, v in A[0][0].items() if all(q[0].get(k) == v for q in A)}
        nt = [x for x in dict.fromkeys(A[0][1]) if all(x in q[1] for q in A)]; cols = {}
        for s, c in zip(samples, col):
            d = {k: v for k, v in P[s][0].items() if k not in every}; r = [x for x in dict.fromkeys(P[s][1]) if x not in nt]
            if r: d["Notes"] = " · ".join(r)
            if d: cols[c] = d
        return case(f, "utf-8", names, tab, every, " · ".join(nt) or None, cols)
    L = rd("cary-uvvis.csv").split("\n"); e = next(k for k in range(3, len(L)) if not L[k].strip()); S = [s for s in L[0].split(",") if s]
    nm = [x for s in S for x in (["Wavelength", "nm"], [s, "Abs"])] + [["", ""]]
    C.append(cary("cary-uvvis.csv", S, table(L[2:e], ","), nm, [2 * k + 1 for k in range(len(S))]))
    L = rd("cary-eclipse.csv").split("\n"); e = next(k for k in range(3, len(L)) if not L[k].strip()); S = L[1].split(",")[1:]
    c = cary("cary-eclipse.csv", S, table(L[3:e], ","), [["Wavelength", "nm"]] + [[s, ""] for s in S], range(1, len(S) + 1))
    for k, v in enumerate(L[2].split(",")[1:]): c["cols"].setdefault(str(k + 1), {})["Label"] = v       # the row of places under the names
    C.append(c)
    # Rigaku .ras: *NAME "value" lines, the table between *RAS_INT_START and *RAS_INT_END.
    L = rd("rigaku.ras", "shift_jis").split("\n"); i, j = L.index("*RAS_INT_START"), L.index("*RAS_INT_END")
    m = {a: v.strip() for a, v in re.findall(r'^\*([A-Z][\w-]*) "(.*)"$', "\n".join(L[:i]), re.M) if v.strip()}
    C.append(case("rigaku.ras", "shift_jis", None, table(L[i + 1:j]), m))
    # WITec's information: "name:<tab>value" under headings that follow an empty line. It holds no table: the five lines of numbers in it are taken for one.
    # LabSpec: "name=<tab>value".
    L = rd("labspec.txt").split("\n"); i = L.index(""); m = dict((a.strip(), v.strip()) for a, v in (l.split("=", 1) for l in L[:i]))
    for k, a in enumerate(("Note1", "Note2")): assert m[a] == "extra header line"
    C.append(case("labspec.txt", "utf-8", None, table([l for l in L[i + 1:] if l]), m, roles="x,y"))
    # A LabRAM's sentences.
    L = rd("labram-notes.txt").split("\n"); i = L.index("")
    C.append(case("labram-notes.txt", "utf-8", [["Raman Shift", "cm-1"], ["Intensity", "arb. units"]], table([l for l in L[i + 2:] if l], "\t", ","), {}, " · ".join(l.lstrip("#") for l in L[:i]), roles="x,y"))
    # Gamry: key, kind, value, label.
    L = rd("gamry.dta").split("\n"); m, i = {}, next(k for k, l in enumerate(L) if l.startswith("CURVE\t"))
    for l in L[1:i + 1]:
        c = [s.strip() for s in l.split("\t")]
        if len(c) >= 4 and c[1] not in ("TABLE",): k = (c[5] if c[1] == "TWOPARAM" else c[-1]).replace("&", "").rstrip(":"); m[k] = ", ".join(c[2:5]) if c[1] == "TWOPARAM" else c[2]
        elif len(c) >= 2 and c[1]: m[c[0]] = ", ".join(x for x in c[1:] if x)
    nm = [[a, "" if u in ("", "#") else u] for a, u in zip(L[i + 1].split("\t"), L[i + 2].split("\t"))]
    C.append(case("gamry.dta", "utf-8", nm, [[None if s == "" else float(s) if re.match(r"^[-+\d.eE]+$", s) and s.strip(".") else None for s in l.split("\t")] for l in L[i + 3:] if l], m, "EXPLAIN" if False else None))
    # Bruker's .xy: one line of name: "value".
    L = rd("bruker.xy").split("\n"); m = {a: v for a, v in re.findall(r'(\w+): "(.*?)"', L[0]) if v}
    C.append(case("bruker.xy", "utf-8", None, table([l for l in L[1:] if l]), m, roles="x,y"))
    # HEKA: quoted names, a time for each channel.
    L = rd("heka.asc").split("\n"); nm = [[s.strip().strip('"')[:-3], s.strip().strip('"')[-2]] if "[" in s else [s.strip().strip('"'), ""] for s in L[2].split("\t")]
    C.append(case("heka.asc", "utf-8", nm, table([l for l in L[3:] if l]), {"Sweep_1_9_1": ", ".join(s.strip().strip('"') for s in L[1].split("\t")[1:] if s.strip())}, "Series_1_9", roles="d,x,y,x,y,x,y,x,y"))
    # Names in tiers: long names, units, comments; and a sample and a time over "[nm];[%R]".
    C.append(case("origin-tiers.txt", "utf-8", [["1000/Temperature", "K^{-1}"], ["Exchange coefficient", "cm/s"]], table(rd("origin-tiers.txt").strip().split("\n")[3:]), {}, cols={1: {"Comments": "k LaMnO_{3}"}}, roles="x,y"))
    C.append(case("origin-tiers-2.txt", "utf-8", [["1000/T", ""], ["LMO/STO", ""], ["LMO/LAO", ""]], table(rd("origin-tiers-2.txt").strip().split("\n")[2:]), {}, cols={1: {"Comments": "k"}}))
    C.append(case("reflectance-tiers.csv", "utf-8", [["", "nm"], ["0,00 sec", "%R"]], table([l for l in rd("reflectance-tiers.csv").split("\n")[3:] if l], ";", ","), {}, cols={1: {"Comments": "Sample 1"}}, roles="x,y"))
    # A wavelength down and a time across.
    L = rd("spectrasuite-times.txt").strip("\n").split("\n")
    C.append(case("spectrasuite-times.txt", "utf-8", [[s, ""] for s in L[0].split("\t")], table(L[1:], "\t"), {}, roles="x" + ",y" * 8))
    # The particle sizer: "name,value,unit", then three tables of which the longest is read.
    L = rd("particle-sizer.csv", "utf-8").split("\n") if False else open(os.path.join(OUT, "particle-sizer.csv"), encoding="cp1252", newline="").read().replace("\r\n", "\n").split("\n")
    i = next(k for k, l in enumerate(L) if l.startswith("Frequency(Hz),Plus")); e = next(k for k in range(i, len(L)) if not L[k].strip()); m = {}
    for l in L[:i]:
        c = [s.strip() for s in l.split(",")]
        if c[0] in ("Item", "") or not re.search("[A-Za-z]", c[0]) or not any(c[1:]) or re.match(r"^[\d.eE+-]+$", c[0]) or "Fitting" in l or "(a.u.)" in l: continue
        m[c[0]] = " ".join(c[1:3]) if len([x for x in c[1:] if x]) == 2 and re.match(r"^([\d.-]+|-+)$", c[1]) else ", ".join(x for x in c[1:] if x)
    m = {k: v for k, v in m.items() if not k.startswith("ILC")}; m["ILC(JL)1"] = "1DmOwn(Nafion)_0260.nzt"
    C.append(case("particle-sizer.csv", "windows-1252", [["Frequency", "Hz"], ["Plus Intensity", "a.u."]], table(L[i + 1:e], ","), m, "Measurement Results · Calculation Results · Zeta Potential · Electrophoretic Mobility", roles="x,y"))
    # BioLogic: "name : value" and names set apart by spaces; "quantity/unit" names.
    L = open(os.path.join(OUT, "biologic.mpt"), encoding="cp1252", newline="").read().replace("\r\n", "\n").split("\n"); n = int(L[1].split(":")[1])
    names = [["mode", ""], ["ox/red", ""], ["error", ""], ["control changes", ""], ["Ns changes", ""], ["counter inc.", ""], ["time", "s"], ["control", "V"], ["Ewe", "V"], ["<I>", "mA"], ["cycle number", ""], ["(Q-Qo)", "C"], ["I Range", ""], ["<Ece>", "V"], ["P", "W"], ["Ewe-Ece", "V"]]
    assert L[n - 1].split("\t")[:16] == [a + ("/" + u if u else "") for a, u in names]
    C.append(dict(file="biologic.mpt", enc="windows-1252", names=names, rows=len([l for l in L[n:] if l]), some={"Nb header lines": "71", "User": None, "Run on channel": "1 (SN 5836)", "Acquisition started on": "07/19/2022 10:15:42", "Device": "SP-200 (SN 0763)", "Electrode surface area": "0.001 cm²",
        "E1 (V)": "1.700", "ti (h:m:s)": "0:00:10.0000", "I Range": "100 µA", "dE/dt unit": "mV/s", "Number of loops": "3", "nc cycles": "4"}))
    L = open(os.path.join(OUT, "witec-information.txt"), encoding="cp1252", newline="").read().replace("\r\n", "\n")
    C.append(dict(file="witec-information.txt", enc="windows-1252", some={"System ID": "100-1100-964", "Date": "Monday, December 14, 2015", "Line Scan › Start Point [µm]": "(-100.00, -100.00, 0.00)", "UHTS300 › Excitation Wavelength [nm]": "532.060", "UHTS300 › Grating": "G2: 1800 g/mm BLZ=500nm",
        "Sample Positioner › Position X [µm]": "0.000", "Notes": "Line_014"}))
    return C

# ---- files made in their makers' forms, from the fields they must give back ----
def made():
    os.makedirs(MADE, exist_ok=True); C = []
    sp = lambda i: 1000 + round(300 * math.exp(-((i - 40) / 6) ** 2)); X = lambda a, b, n, d: [f"{a + b * i:.{d}f}" for i in range(n)]
    def put(name, text, names, tab, meta, enc="utf-8", **k):
        open(os.path.join(MADE, name), "w", encoding=enc, newline="").write(text.replace("\n", "\r\n")); C.append(case("made/" + name, enc, names, tab, meta, **k))
    T = lambda xs, ys: [[float(x), float(y)] for x, y in zip(xs, ys)]; Y = [str(sp(i)) for i in range(60)]
    body = lambda xs, ys, sep="\t": "".join(f"{x}{sep}{y}\n" for x, y in zip(xs, ys))
    andor = {"Date and Time": "Tue Dec  8 10:37:21.408 2026", "Software Version": "4.31.30023.0", "Temperature (C)": "-60", "Model": "DV420A_OE", "Data Type": "Counts", "Acquisition Mode": "Accumulate", "Trigger Mode": "Internal", "Exposure Time (secs)": "1.09",
             "Number of Accumulations": "10", "Readout Mode": "Full Vertical Binning", "Horizontally flipped": "false", "Vertical Shift Speed (usecs)": "16.25", "Pixel Readout Rate (MHz)": "0.05", "Pre-Amplifier Gain": "1x", "Serial Number": "9853", "Wavelength (nm)": "680", "Grating Groove Density (l/mm)": "300"}
    x = X(456.75363, .21256, 60, 5); h = "".join(f"{k}:\t\t{v}\n" for k, v in andor.items()) + "Slit:\t\t\n"
    put("andor-header-after.asc", body(x, Y) + "\n" + h, None, T(x, Y), andor, roles="x,y"); put("andor-header-before.asc", h + "\n" + body(x, Y), None, T(x, Y), andor, roles="x,y")
    x = X(339.2, .37, 60, 3); ov = {"Date": "Tue Dec 08 10:37:21 CET 2026", "User": "lab", "Spectrometer": "FLMS12345", "Trigger mode": "0", "Integration Time (sec)": "1.000000E-1", "Scans to average": "10", "Boxcar width": "0", "XAxis mode": "Wavelengths"}
    put("oceanview.txt", "Data from FLMS12345__0__00001.txt Node\n\n" + "".join(f"{k}: {v}\n" for k, v in ov.items()) + ">>>>>Begin Spectral Data<<<<<\n" + body(x, Y), None, T(x, Y), ov, notes="Data from FLMS12345__0__00001.txt Node", roles="x,y")
    av = {"Integration time [ms]": "100,000", "Averaging Nr. [scans]": "5", "Smoothing Nr. [pixels]": "0", "Data measured with spectrometer [name]": "1104123U1"}
    put("avantes.txt", "Nr1\n" + "".join(f"{k}: {v}\n" for k, v in av.items()) + "Wave   ;Sample   ;Dark     ;Reference;Scope\n[nm]   ;[counts] ;[counts] ;[counts]\n\n" + "".join(f"{a.replace('.', ',')};{b},120;700,000;0,000;{int(b) - 700},120\n" for a, b in zip(x, Y)),
        [["Wave", "nm"], ["Sample", "counts"], ["Dark", "counts"], ["Reference", "counts"], ["Scope", ""]], [[float(a), float(b) + .12, 700, 0, float(b) - 700 + .12] for a, b in zip(x, Y)], av, notes="Nr1", roles="x,y,d,d,y")
    x = X(400, .5, 60, 2); ed = {"Labels": "Em1", "Type": "Emission Scan", "Start": "400.00", "Stop": "430.00", "Step": "0.50", "Fixed/Offset": "365.00", "Xaxis": "Wavelength(nm)", "Yaxis": "Counts", "Scans": "1"}
    put("edinburgh.txt", "".join(f"{k},{v},\n" for k, v in ed.items()) + "\n" + "".join(f"{a},{b},\n" for a, b in zip(x, Y)), None, [[float(a), float(b), None] for a, b in zip(x, Y)], ed)
    x = X(399.193, .964, 60, 3); j1 = {"TITLE": "Sample 1", "DATA TYPE": "INFRARED SPECTRUM", "ORIGIN": "JASCO", "DATE": "08/12/2026", "TIME": "10:37:21", "SPECTROMETER/DATA SYSTEM": "FT/IR-4100", "XUNITS": "1/CM", "YUNITS": "TRANSMITTANCE"}
    j2 = {"Comments": {"Sample name": "polystyrene"}, "Detailed Information": {"Creation date": "08/12/2026 10:37"}, "Measurement Information": {"Model Name": "FT/IR-4100typeA", "Resolution": "4 cm-1", "Accumulation": "16"}}
    put("jasco.txt", "".join(f"{k}\t{v}\n" for k, v in j1.items()) + "OWNER\t\nXYDATA\n" + body(x, Y) + "\n##### Extended Information\n" + "".join(f"[{s}]\n" + "".join(f"{k}\t{v}\n" for k, v in d.items()) for s, d in j2.items()), None, T(x, Y),
        {**j1, **{f"{s} › {k}": v for s, d in j2.items() for k, v in d.items()}}, notes="Extended Information", roles="x,y")
    x = X(100, 3.1, 60, 3); ls = {"Acq. time (s)": "1", "Range (cm-¹)": "100…3200", "Objective": "100x", "Laser (nm)": "532.17", "Temperature (°C)": "-60", "Durée (s)": "10", "Проба": "НВ-7", "試料": "ダイヤモンド", "Date": "08.12.2026 10:37"}
    put("labspec-any-script.txt", "".join(f"#{k}=\t{v}\n" for k, v in ls.items()) + body(x, Y), None, T(x, Y), ls, roles="x,y")
    x = X(500, .5, 60, 2); ge = {"Messung": "Probe 7", "Belichtungszeit (s)": "0,5", "Temperatur (°C)": "21,3", "Länge des Spalts (µm)": "50", "Datum": "08.12.2026 10:37"}
    put("german-1252.txt", "".join(f"{k}: {v}\n" for k, v in ge.items()) + "Wellenlänge (nm)\tIntensität (a.u.)\n" + "".join(f"{a}\t{int(b) / 8:.3f}\n".replace(".", ",") for a, b in zip(x, Y)), [["Wellenlänge", "nm"], ["Intensität", "a.u."]], [[float(a), int(b) / 8] for a, b in zip(x, Y)], ge, enc="windows-1252", roles="x,y")
    se = {"Detector": {"Temperature": ("-60", "°C"), "Gain": ("2", "")}, "Laser": {"Temperature": ("21.5", "°C"), "Power": ("0.8", "mW")}}
    put("sections.csv", "[Header]\nSample,A12\n" + "".join(f"[{s}]\n" + "".join(f"{k},{v},{u}\n" for k, (v, u) in d.items()) for s, d in se.items()) + "[Data]\nWavelength (nm),Intensity\n" + body(x, Y, ","), [["Wavelength", "nm"], ["Intensity", ""]], T(x, Y),
        {"Sample": "A12", **{f"{s} › {k}": f"{v} {u}".strip() for s, d in se.items() for k, (v, u) in d.items()}}, roles="x,y")
    many = {f"Setting {chr(65 + i // 26)}{chr(65 + i % 26)}": f"{i * 1.5}" for i in range(300)}; many["A name of a setting that goes a good way past forty-eight characters"] = "7"
    put("three-hundred-fields.txt", "".join(f"{k}: {v}\n" for k, v in many.items()) + body(x, Y), None, T(x, Y), many, roles="x,y")
    put("repeated-names.txt", "Slit: 1 mm\nSlit: 2 mm\nSlit: 1 mm\nPath: C:\\data\\run 7\nLink: http://example.org/a\nTime 10:37:21\nLimit >= 5\n" + body(x, Y), None, T(x, Y), {"Slit": "1 mm", "Slit (2)": "2 mm", "Path": "C:\\data\\run 7", "Link": "http://example.org/a"}, notes="Time 10:37:21 · Limit >= 5", roles="x,y")
    x = [str(400 + 5 * i) for i in range(40)]; tab = [[float(a)] + [float(sp(i) + k) for k in range(6)] for i, a in enumerate(x)]
    put("labelled-rows.csv", "Plate,P7\nReader,Tecan Spark\n\nCompound,A,A,A,B,B,B\nConcentration (µM),0.1,1,10,0.1,1,10\nWavelength (nm),w1,w2,w3,w4,w5,w6\n" + "".join(",".join([a] + [str(sp(i) + k) for k in range(6)]) + "\n" for i, a in enumerate(x)), [["Wavelength", "nm"]] + [[f"w{k}", ""] for k in range(1, 7)], tab, {"Plate": "P7", "Reader": "Tecan Spark"},
        cols={k + 1: {"Compound": "AAABBB"[k], "Concentration (µM)": ["0.1", "1", "10"][k % 3]} for k in range(6)}, roles="x" + ",y" * 6)
    x = X(500, .5, 60, 2)
    put("list-then-names.txt", "Exposure\t10\nGain\t2\nOperator\tJohn\nWavelength\tIntensity\n" + body(x, Y), [["Wavelength", "nm"], ["Intensity", ""]], T(x, Y), {"Exposure": "10", "Gain": "2", "Operator": "John"}, roles="x,y")
    put("list-only.txt", "Exposure\t10\nGain\t2\nSample\tNV7\nOperator\tJohn\n" + body(x, Y), None, T(x, Y), {"Exposure": "10", "Gain": "2", "Sample": "NV7", "Operator": "John"}, roles="x,y")
    put("spaces.txt", "Exposure   10 s\nGain   2\nOperator   John Smith\n\nRaman Shift (cm-1)  Intensity (a.u.)\n" + body(x, Y, " "), [["Raman Shift", "cm-1"], ["Intensity", "a.u."]], T(x, Y), {"Exposure": "10 s", "Gain": "2", "Operator": "John Smith"}, roles="x,y")
    x = [f"{i * .001:.6f}" for i in range(60)]
    put("oscilloscope.csv", "Model,MDO3024\nFirmware Version,1.26\n\nPoint Format,Y,\nHorizontal Units,S,\nSample Interval,4e-10,\nVertical Units,V,\n\nTIME,CH1\n" + body(x, Y, ","), [["TIME", ""], ["CH1", ""]], T(x, Y), {"Model": "MDO3024", "Firmware Version": "1.26", "Point Format": "Y", "Horizontal Units": "S", "Sample Interval": "4e-10", "Vertical Units": "V"}, roles="x,y")
    return C

# ---- a file's characters: headers as people write them, in the encodings their software writes, by Python's own encoders ----
def encodings():
    import base64
    de = "Temperatur (°C): 21,3\nLänge des Spalts (µm): 50\nGröße: 3 cm²\nPrüfer: „Müller“ – Gerät läuft\n"; en = "Note: don’t open the shutter, it’s set at 5 µm\nThe sample’s holder: “A7” – 21 °C ± 0.5\n"
    fr = "Durée d’acquisition: 10 s\nÉchantillon: référence n° 3\nLongueur d’onde: 532 nm\n"; deg = "Temperature (°C)\t21.5\n400\t1\n401\t2\n"
    ru = "Образец: НВ центры в алмазе\nВремя накопления: 10 с\nТемпература: 21\n"; ja = "試料名: ダイヤモンド\n測定日: 2026年12月8日\n露光時間: 10 秒\nモード: 標準\n"; ja1 = "*NAME-1 \"標準入射光学ユニット|Standard\"\n"
    zh = "样品名称: 金刚石\n曝光时间: 10 秒\n温度: 室温\n操作员: 王\n"; ko = "시료: 다이아몬드\n노출 시간: 10\n"; cs = "Vzorek: diamant č. 3\nVlnová délka: 532 nm\nŽádný filtr\n"
    rows = "".join(f"{400 + i}\t{1000 + i}\n" for i in range(40)); out = []
    def add(name, text, py, enc, found=True): t = text + rows; out.append(dict(name=name, enc=enc, found=found, text=t, b64=base64.b64encode(t.encode(py)).decode()))
    add("plain letters", "Exposure: 10\n", "ascii", "utf-8")
    for n, t in (("German", de), ("English", en), ("French", fr), ("one degree sign", deg)): add(n, t, "cp1252", "windows-1252"); add(n, t, "utf-8", "utf-8")
    add("German", de, "utf-8-sig", "utf-8"); add("German", de, "utf-16", "utf-16le"); add("German", de, "utf-16-le", "utf-16le"); add("German", de, "utf-16-be", "utf-16be")
    add("Russian", ru, "cp1251", "windows-1251"); add("Russian", ru, "utf-8", "utf-8"); add("Japanese", ja, "shift_jis", "shift_jis"); add("one line of Japanese", ja1, "shift_jis", "shift_jis"); add("Japanese", ja, "utf-8", "utf-8"); add("Chinese", zh, "gb18030", "gb18030")
    for n, t, py, e in (("German", de.replace("²", "2"), "mac_roman", "macintosh"), ("Czech", cs, "cp1250", "windows-1250"), ("Korean", ko, "euc_kr", "euc-kr"), ("Chinese", "樣品: 鑽石\n", "big5", "big5")): add(n, t, py, e, False)
    return out

# ---- what a header's values say: dates written by Python in the forms instruments write, numbers with their units ----
def values():
    import datetime as D, random
    R = random.Random(28); out = dict(dates=[], numbers=[], texts=[]); ms = lambda t: round((t - D.datetime(1970, 1, 1)).total_seconds() * 1000)
    en = "January February March April May June July August September October November December".split(); de = "Januar Februar März April Mai Juni Juli August September Oktober November Dezember".split()
    de3 = "Jan Feb Mrz Apr Mai Jun Jul Aug Sep Okt Nov Dez".split(); fr = "janvier février mars avril mai juin juillet août septembre octobre novembre décembre".split(); es = "enero febrero marzo abril mayo junio julio agosto septiembre octubre noviembre diciembre".split(); it = "gennaio febbraio marzo aprile maggio giugno luglio agosto settembre ottobre novembre dicembre".split()
    wd = "Monday Tuesday Wednesday Thursday Friday Saturday Sunday".split(); wde = "Mo Di Mi Do Fr Sa So".split()
    h12 = lambda t: f"{(t.hour % 12) or 12}:{t.minute:02d}:{t.second:02d} {'AM' if t.hour < 12 else 'PM'}"; hms = "%H:%M:%S"
    F = [(lambda t: t.strftime("%Y-%m-%d " + hms), {}), (lambda t: t.strftime("%Y-%m-%dT" + hms) + f".{t.microsecond // 1000:03d}Z", {}), (lambda t: t.strftime("%Y/%m/%d %H:%M"), {}), (lambda t: t.strftime("%Y-%m-%d"), {}),
         (lambda t: f"{wd[t.weekday()][:3]} {en[t.month - 1][:3]} {t.day:2d} {t:{hms}}.{t.microsecond // 1000:03d} {t.year}", {}), (lambda t: f"{wd[t.weekday()]}, {en[t.month - 1]} {t.day}, {t.year} {h12(t)}", {}), (lambda t: f"{wd[t.weekday()]}, {en[t.month - 1]} {t.day}, {t.year}", {}),
         (lambda t: f"{t.day}-{en[t.month - 1][:3]}-{t.year % 100:02d} {t:%H:%M}", {}), (lambda t: f"{t.day:02d} {en[t.month - 1][:3].upper()} {t.year} {t:{hms}}", {}), (lambda t: f"{t.day}. {de[t.month - 1]} {t.year}, {t:%H:%M} Uhr", {}), (lambda t: f"{wde[t.weekday()]}. {t.day}. {de3[t.month - 1]} {t.year} {t:{hms}}", {}),
         (lambda t: f"{t.day} {fr[t.month - 1]} {t.year} {t:%H:%M}", {}), (lambda t: f"{t.day} de {es[t.month - 1]} de {t.year}", {}), (lambda t: f"{t.day} {it[t.month - 1]} {t.year}", {}), (lambda t: t.strftime("%d.%m.%Y " + hms), {}), (lambda t: t.strftime("%d.%m.%y %H:%M"), {}), (lambda t: f"{t.day}.{t.month}.{t.year}", {}),
         (lambda t: t.strftime("%m/%d/%Y ") + h12(t), dict(order="mdy")), (lambda t: t.strftime("%d/%m/%Y " + hms), dict(order="dmy")), (lambda t: f"{t.month}/{t.day}/{t.year % 100:02d} {h12(t)}", dict(order="mdy")), (lambda t: t.strftime("%m-%d-%Y, " + hms), dict(order="mdy"))]
    for f, o in F:
        for _ in range(12):
            t = D.datetime(1980, 1, 1) + D.timedelta(milliseconds=R.randrange(0, 60 * 365 * 86400 * 1000)); s = f(t)
            k = t.replace(microsecond=t.microsecond // 1000 * 1000) if re.search(r"\d\.\d{3}(Z| )", s) else t.replace(microsecond=0) if re.search(r":\d\d:\d\d", s) else t.replace(second=0, microsecond=0) if ":" in s else t.replace(hour=0, minute=0, second=0, microsecond=0)
            out["dates"].append(dict(s=s, clock=ms(k), t=ms(k), **o))
    k = ms(D.datetime(2026, 12, 8, 10, 37, 21))
    for s, off in (("Tue Dec 08 10:37:21 CET 2026", 60), ("2026-12-08 10:37:21+01:00", 60), ("2026-12-08T10:37:21-0500", -300), ("08.12.2026 10:37:21 MEZ", 60), ("2026-12-08 10:37:21 UTC", 0)): out["dates"].append(dict(s=s, clock=k, t=k - off * 60000))
    for s, amb in (("12/08/2026 10:37:21", "dmy"), ("8/12/2026 10:37:21 AM", "mdy"), ("12/08/2026 10:37:21 AM", "mdy")): out["dates"].append(dict(s=s, clock=ms(D.datetime(2026, 8, 12, 10, 37, 21) if s != "12/08/2026 10:37:21 AM" and s[0] == "8" else D.datetime(2026, 8, 12, 10, 37, 21) if amb == "dmy" else D.datetime(2026, 12, 8, 10, 37, 21)), amb=amb))
    for s, q in (("10:37:21", 38241), ("5:03:17 PM", 61397), ("12:00:05 AM", 5), ("9:05", 32700), ("23:59:59.250", 86399.25)): out["dates"].append(dict(s=s, clock=round(q * 1000), tod=True))
    for s, v, u, o in (("1.09", 1.09, "", {}), ("1,09", 1.09, "", {}), ("1,09 s", 1.09, "s", {}), ("300 K", 300, "K", {}), ("785nm", 785, "nm", {}), ("-60 °C", -60, "°C", {}), ("−60 °C", -60, "°C", {}), ("16.25", 16.25, "", {}), ("1.000000E-1", .1, "", {}), ("2.5e3 counts/s", 2500, "counts/s", {}), ("100,000", 100000, "", {}), ("100,000", 100, "", dict(dec=",")),
            ("1.234", 1.234, "", {}), ("1.234", 1234, "", dict(dec=",")), ("1.234.567,5", 1234567.5, "", {}), ("1,234,567.5", 1234567.5, "", {}), ("1 234,5", 1234.5, "", dict(dec=",")), ("4 cm-1", 4, "cm-1", {}), ("0.8 mW/cm2", .8, "mW/cm2", {}), ("10%", 10, "%", {}), ("50x", 50, "x", {}), ("100000 (USB2G12345)", 100000, "", {}), ("12 [ms]", 12, "ms", {}), ("~5 K", 5, "K", {}), ("5×10⁻³ mbar", .005, "mbar", {}), ("0.001 cm²", .001, "cm²", {}), ("21.5 deg C", 21.5, "deg C", {}), ("7", 7, "", {}), ("+3.5 V", 3.5, "V", {})):
        out["numbers"].append(dict(s=s, v=v, u=u, **o))
    for s, n in (("DV420A_OE", 420), ("4.31.30023.0", None), ("G2: 1800 g/mm BLZ=500nm", 2), ("Raman 532", 532), ("10-20", 10), ("50...1000", 50), ("0.1, 2, 3", .1), ("Accumulate", None), ("1/CM", 1), ("192.168.1.105", None), ("NV-7", 7), ("31.02.2026", None), ("99/99/2026", 99), ("run on 8 December", 8), ("C:\\data\\run 7", 7), ("Spring 2026", 2026), ("May", None)): out["texts"].append(dict(s=s, n=n))
    return out

if __name__ == "__main__":
    os.makedirs(OUT, exist_ok=True)
    if "--cut" in sys.argv: cut(sys.argv[sys.argv.index("--cut") + 1]); print("cut", len(os.listdir(OUT))); sys.exit()
    C = real() + made(); json.dump({"cases": C, "encodings": encodings(), "values": values()}, open(os.path.join(HERE, "fixtures", "files.json"), "w", encoding="utf-8", newline="\n"), ensure_ascii=False, indent=1); print(len(C), "files")
