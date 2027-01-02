/* Tests for the import parser in kurve.html.
   The app has no build step, so this pulls the parser block straight out of
   the HTML between the ==PARSER:START==/==PARSER:END== markers and runs it.
   Usage: node tools/parser-test.mjs [path/to/kurve.html]                   */
import { existsSync, readFileSync, readdirSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { dirname, join } from "node:path";
import zlib from "node:zlib";

const here = dirname(fileURLToPath(import.meta.url));
const html = readFileSync(process.argv[2] || join(here, "..", "kurve.html"), "utf8");
const m = html.match(/==PARSER:START==[\s\S]*?\*\/([\s\S]*?)\/\* ==PARSER:END==/);
if (!m) { console.error("Could not find the parser block in kurve.html"); process.exit(1); }

// checkColumns formats numbers with the app's fmt(); a plain stub is enough here.
const src = `const fmt=(v)=>String(v);\n${m[1]}\nreturn {readingCheck,readingOf,readingRead,globOk,analyzeFile,guessUnit,decodeText,fieldValue,dateOrder,colFields,toNumber,detectFormat,checkColumns,splitLine,splitColName,detectRoles,nearOneWay,parseLineList,parseFillList,timeOf,spcFile,spcTable,opusFile,speBinFile,qudiFile,qudiRepr,xlsxRead,xlsxSheetText,xlsxParts,xlsxBytes,zipWrite,zipEntries,zipData,inflateRaw,crc32,xlsxDateFmt,xlsxSerialToUnix,htmlTable,xmlRead,XL_TXT};`;
const P = new Function(src)();

let pass = 0, fail = 0;
const results = [];
function check(name, cond, detail) {
  if (cond) { pass++; results.push(["ok", name, ""]); }
  else { fail++; results.push(["FAIL", name, detail == null ? "" : String(detail)]); }
}
const close = (a, b) => a != null && b != null && Math.abs(a - b) < 1e-9;

/* ---------- toNumber ---------- */
check("plain decimal", close(P.toNumber("3.14", "."), 3.14));
check("comma decimal", close(P.toNumber("3,14", ","), 3.14));
check("euro thousands + decimal", close(P.toNumber("1.234,56", ","), 1234.56));
check("us thousands", close(P.toNumber("1,234.56", "."), 1234.56));
check("scientific", close(P.toNumber("1.23E+04", "."), 12300));
check("fortran D exponent", close(P.toNumber("1.23D+04", "."), 12300));
check("quoted number", close(P.toNumber('"42.5"', "."), 42.5));
check("NaN is missing", P.toNumber("NaN", ".") === null);
check("N/A is missing", P.toNumber("N/A", ".") === null);
check("dashes are missing", P.toNumber("--", ".") === null);
check("excel error is missing", P.toNumber("#DIV/0!", ".") === null);
check("infinity is missing", P.toNumber("-Inf", ".") === null);
check("empty is missing", P.toNumber("", ".") === null);
check("text is missing", P.toNumber("abc", ".") === null);
/* Numbers as documents write them */
check("unicode minus", close(P.toNumber("\u22120.5", "."), -0.5));
check("unicode minus in an exponent", close(P.toNumber("5E\u22123", "."), 0.005));
check("en dash as a minus", close(P.toNumber("\u20132.25", "."), -2.25));
check("times ten to the", close(P.toNumber("5\u00d710^-3", "."), 0.005));
check("superscript exponent", close(P.toNumber("1.5\u00d710\u207b\u00b3", "."), 0.0015));
check("superscript exponent, comma decimal", close(P.toNumber("2,5\u00d710\u00b2", ","), 250));
check("no-break space thousands", close(P.toNumber("1\u00a0234\u00a0567,5", ","), 1234567.5));
check("narrow no-break space thousands, point", close(P.toNumber("12\u202f345.25", "."), 12345.25));
check("space thousands with a decimal comma", close(P.toNumber("1 234,5", ","), 1234.5));
check("plain spaces are not thousands without a decimal comma", P.toNumber("100 200 300", ".") === null);
check("hex is a label", P.toNumber("0x10", ".") === null);
check("binary is a label", P.toNumber("0b11", ".") === null);
check("2x105 is not 2e5", P.toNumber("2x105", ".") === null);
{ const r = P.analyzeFile("x,y\n1,\u22120.5\n2,\u22121.25\n3,0.75\n4,\u22122\n5,1\n6,\u22123\n7,2\n8,\u22121\n");
  check("a file with typographic minus signs keeps every row", r.rows.length === 8 && close(r.cols[1][0], -0.5) && close(r.cols[1][5], -3), r.rows.length); }
{ const r = P.analyzeFile("x;y\n1;1\u00a0234,5\n2;2\u00a0345,5\n3;3\u00a0456,5\n4;4\u00a0567,5\n5;5\u00a0678,5\n");
  check("a French export with no-break space thousands", r.rows.length === 5 && close(r.cols[1][2], 3456.5), r.rows.length+" "+(r.cols[1]||[]).join(" ")); }
{ const r = P.analyzeFile("100 200 300\n110 210 310\n120 220 320\n130 230 330\n140 240 340\n");
  check("space-separated columns stay columns", r.cols.length === 3 && r.rows.length === 5, r.cols.length+" cols"); }
{ const r = P.analyzeFile('Shift,"Intensity\n(counts)"\n100,5\n101,6\n102,7\n103,8\n104,9\n');
  check("a header cell with a line break stays one header", r.rows.length === 5 && r.headerRow && /Intensity \(counts\)/.test(r.headerRow[1]), JSON.stringify(r.headerRow)); }
{ const r = P.analyzeFile('size,len\n12" pipe,1\n2,3\n4,5\n6,7\n8,9\n10,11\n');
  check("a stray inch mark does not swallow lines", r.rows.length >= 5, r.rows.length); }
{ const r = P.analyzeFile('a,b\n"unclosed,1\n2,3\n4,5\n6,7\n8,9\n10,11\n12,13\n');
  check("an unclosed quote is left alone", r.rows.length >= 6, r.rows.length); }
check("negative kept", close(P.toNumber("-999", "."), -999));

/* ---------- 1. plain CSV ---------- */
{
  const f = P.analyzeFile("Wavelength (nm),Intensity (counts)\n400,120\n401,133\n402,151\n");
  check("csv: delimiter", f.delim === ",", f.delim);
  check("csv: decimal", f.dec === ".", f.dec);
  check("csv: rows", f.rows.length === 3, f.rows.length);
  check("csv: header", f.headerRow && f.headerRow[0] === "Wavelength (nm)", JSON.stringify(f.headerRow));
  check("csv: x values", close(f.cols[0][0], 400) && close(f.cols[0][2], 402));
  check("csv: roles", f.roles.join() === "x,y", f.roles.join());
  const c = P.splitColName(f.headerRow[0]);
  check("csv: unit split", c.long === "Wavelength" && c.unit === "nm", JSON.stringify(c));
}

/* ---------- 2. European semicolon + comma decimals ---------- */
{
  const f = P.analyzeFile("Wellenlänge;Intensität\n400,5;1234,56\n401,0;1300,10\n401,5;1450,00\n");
  check("euro: delimiter", f.delim === ";", f.delim);
  check("euro: decimal", f.dec === ",", f.dec);
  check("euro: x parsed", close(f.cols[0][0], 400.5), f.cols[0][0]);
  check("euro: y parsed", close(f.cols[1][0], 1234.56), f.cols[1][0]);
  check("euro: 3 rows", f.rows.length === 3, f.rows.length);
}

/* ---------- 3. instrument preamble + tabs ---------- */
{
  const text = [
    "## Spectrum file v2.1", "Sample ID: PET-004", "Operator: R. Whitfield",
    "Integration Time (msec): 200", "Temperature = 21.4 C", "Spectra Averaged: 25", "",
    "Raman shift\tIntensity", "500.0\t1201", "501.0\t1320", "502.0\t1455", "503.0\t1390",
  ].join("\n");
  const f = P.analyzeFile(text);
  check("preamble: delimiter", f.delim === "\t", f.delim);
  check("preamble: data start", f.start === 8, f.start);
  check("preamble: rows", f.rows.length === 4, f.rows.length);
  check("preamble: header found", f.headerRow && f.headerRow[0] === "Raman shift", JSON.stringify(f.headerRow));
  check("preamble: sample id", f.meta["Sample ID"] === "PET-004", JSON.stringify(f.meta));
  check("preamble: equals form", f.meta["Temperature"] === "21.4 C", JSON.stringify(f.meta));
  check("preamble: hash stripped", f.meta["Integration Time (msec)"] === "200", JSON.stringify(f.meta));
  check("preamble: unit guess", P.splitColName("Raman shift").unit === "cm⁻¹");
}

/* ---------- 4. whitespace, no header ---------- */
{
  const f = P.analyzeFile("  1.0   2.5\n  2.0   3.5\n  3.0   4.5\n");
  check("ws: delimiter", f.delim === "ws", f.delim);
  check("ws: no header", f.headerRow === null, JSON.stringify(f.headerRow));
  check("ws: rows", f.rows.length === 3, f.rows.length);
  check("ws: parsed", close(f.cols[1][2], 4.5), f.cols[1][2]);
}

/* ---------- 5. descending X plus trailing junk ---------- */
{
  const text = ["cm-1,A", "4000,0.01", "3999,0.02", "3998,0.05", "3997,0.03",
                "", "End of data", "Total points: 4"].join("\n");
  const f = P.analyzeFile(text);
  check("footer: rows", f.rows.length === 4, f.rows.length);
  check("footer: junk counted", f.footerCount === 2, f.footerCount);
  const findings = P.checkColumns(f.cols[0], f.cols[1]);
  check("footer: descending flagged", findings.some(v => v.id === "descX"), JSON.stringify(findings));
  check("footer: not called unsorted", !findings.some(v => v.id === "nonmono"));
}

/* ---------- 6. missing values and gaps ---------- */
{
  const f = P.analyzeFile("x,y\n1,10\n2,NaN\n3,30\n4,\n5,50\n");
  check("missing: rows kept", f.rows.length === 5, f.rows.length);
  check("missing: NaN null", f.cols[1][1] === null);
  check("missing: empty null", f.cols[1][3] === null);
  const findings = P.checkColumns(f.cols[0], f.cols[1]);
  const gaps = findings.find(v => v.id === "gaps");
  check("missing: gaps reported", gaps && /2 rows/.test(gaps.text), gaps && gaps.text);
}

/* ---------- 7. X,Y,X,Y paired export ---------- */
{
  const f = P.analyzeFile("x1,y1,x2,y2\n1,5,1,9\n2,6,2,8\n3,7,3,7\n");
  check("paired: detected", f.paired === true, f.paired);
  check("paired: 4 columns", f.ncol === 4, f.ncol);
}

/* ---------- 8. error column detection ---------- */
{
  const f = P.analyzeFile("Time,Signal,Std Dev\n0,100,3\n1,90,2.8\n2,81,2.6\n");
  check("error col: roles", f.roles.join() === "x,y,e", f.roles.join());
}

/* ---------- 9. quoted fields containing commas ---------- */
{
  const f = P.analyzeFile('"x","y, corrected"\n1,2\n2,4\n3,6\n');
  check("quoted: 2 columns", f.ncol === 2, f.ncol);
  check("quoted: header kept whole", f.headerRow[1] === "y, corrected", JSON.stringify(f.headerRow));
}

/* ---------- 10. unsorted with duplicates ---------- */
{
  const f = P.analyzeFile("x,y\n3,30\n1,10\n2,20\n2,22\n");
  const findings = P.checkColumns(f.cols[0], f.cols[1]);
  check("dirty: unsorted flagged", findings.some(v => v.id === "nonmono"), JSON.stringify(findings));
  check("dirty: duplicate flagged", findings.some(v => v.id === "dupX"), JSON.stringify(findings));
}

/* ---------- 11. saturation ---------- */
{
  let text = "x,y\n";
  for (let i = 0; i < 20; i++) text += `${i},${i > 7 && i < 14 ? 65535 : 1000 + i * 30}\n`;
  const f = P.analyzeFile(text);
  const findings = P.checkColumns(f.cols[0], f.cols[1]);
  check("saturation flagged", findings.some(v => v.id === "sat"), JSON.stringify(findings));
}

/* ---------- 12. uneven spacing ---------- */
{
  const xs = [0, 1, 2, 3, 4, 5, 9, 14, 20, 27, 35];
  const f = P.analyzeFile("x,y\n" + xs.map(x => `${x},${x * 2}`).join("\n") + "\n");
  const findings = P.checkColumns(f.cols[0], f.cols[1]);
  check("uneven spacing flagged", findings.some(v => v.id === "uneven"), JSON.stringify(findings));
  const even = P.analyzeFile("x,y\n" + [0,1,2,3,4,5,6,7,8,9,10].map(x => `${x},${x}`).join("\n") + "\n");
  check("even spacing not flagged", !P.checkColumns(even.cols[0], even.cols[1]).some(v => v.id === "uneven"));
}

/* ---------- 13. BOM and CRLF ---------- */
{
  const f = P.analyzeFile("﻿x,y\r\n1,2\r\n3,4\r\n");
  check("bom: header clean", f.headerRow[0] === "x", JSON.stringify(f.headerRow));
  check("bom: rows", f.rows.length === 2, f.rows.length);
}

/* ---------- 14. overrides beat detection ---------- */
{
  const text = "x;y\n1,5;2,5\n2,5;3,5\n";
  const f = P.analyzeFile(text, { dec: "." });
  check("override: decimal honoured", f.dec === ".", f.dec);
  check("override: values differ", f.cols[0][0] === null || f.cols[0][0] !== 1.5, f.cols[0][0]);
}

/* ---------- 15. single column (pasting one column of numbers) ---------- */
{
  const f = P.analyzeFile("1\n2\n3\n4\n");
  check("single col: 4 rows", f.rows.length === 4, f.rows.length);
  check("single col: values", close(f.cols[0][3], 4), f.cols[0][3]);
}

/* ---------- 15b. a multichannel analyser's file: one column, TKA times ---------- */
{
  const counts = Array.from({ length: 40 }, (_, i) => Math.round(50 + 400 * Math.exp(-0.5 * ((i - 20) / 2) ** 2)));
  const text = ["1800", "1809", ...counts.map(String)].join("\r\n") + "\r\n";
  const f = P.analyzeFile(text, { fname: "aufgabe-3-untergrund.TKA" });
  check("tka: one column", f.ncol === 1 && f.single === true, f.ncol);
  check("tka: live and real time read", f.tka && f.tka.live === 1800 && f.tka.real === 1809, JSON.stringify(f.tka));
  check("tka: the times are not channels", f.rows.length === 40 && f.cols[0][0] === counts[0], `${f.rows.length} rows, first ${f.cols[0][0]}`);
  check("tka: the times are metadata", f.meta["Live time"] === "1800 s" && f.meta["Real time"] === "1809 s" && f.meta["Dead time"] === "0.5 %", JSON.stringify(f.meta));
  check("tka: the one column is Y, against its row number", f.roles[0] === "y" && P.detectRoles(null, f.cols).xi === -1, f.roles.join());
  const same = P.analyzeFile(text, { fname: "spectrum.txt" });
  check("tka: another extension keeps every line as a channel", !same.tka && same.rows.length === 42, same.rows.length);
  const asked = P.analyzeFile(text, { fname: "spectrum.txt", tka: true });
  check("tka: asked for, read whatever the extension", asked.tka && asked.rows.length === 40, asked.rows.length);
  const refused = P.analyzeFile(text, { fname: "a.tka", tka: false });
  check("tka: switched off, every line is a channel", !refused.tka && refused.rows.length === 42, refused.rows.length);
  const odd = P.analyzeFile(["1809", "1800", "5", "6", "7"].join("\n"), { fname: "b.TKA" });
  check("tka: real time shorter than live is not taken for times", !odd.tka && odd.rows.length === 5, JSON.stringify(odd.tka));
  const big = P.analyzeFile(["300", "301", ...Array.from({ length: 8190 }, (_, i) => String(i % 97))].join("\n"), { fname: "c.tka" });
  check("tka: 8190 channels", big.rows.length === 8190 && big.cols[0][8189] === 8189 % 97, big.rows.length);
}

/* ---------- 15b3. JCAMP-DX ---------- */
{
  const eq = (a, b) => a.length === b.length && a.every((v, i) => Math.abs(v - b[i]) < 1e-9);
  const affn = ["##TITLE= Polystyrene film", "##JCAMP-DX= 4.24", "##DATA TYPE= INFRARED SPECTRUM", "##ORIGIN= Lab 3", "##OWNER= public", "##XUNITS= 1/CM", "##YUNITS= ABSORBANCE",
    "##XFACTOR= 1", "##YFACTOR= 1", "##FIRSTX= 400", "##LASTX= 404", "##NPOINTS= 5", "##XYDATA= (X++(Y..Y))", "400 1.0E-01 2.0E-01 3.0E-01  $$ a comment", "403 4.0E-01 5.0E-01", "##END="].join("\r\n");
  const a = P.analyzeFile(affn, { fname: "ps.jdx" });
  check("jcamp: plain numbers with exponents, X from FIRSTX to LASTX", a.jdx && /AFFN/.test(a.jdx.form) && eq(a.cols[0], [400, 401, 402, 403, 404]) && eq(a.cols[1], [0.1, 0.2, 0.3, 0.4, 0.5]), JSON.stringify([a.jdx, a.cols]));
  check("jcamp: the units named, its labels kept as the header's fields", a.headerRow && a.headerRow[0] === "Wavenumber (cm⁻¹)" && a.headerRow[1] === "Absorbance" && a.meta["ORIGIN"] === "Lab 3" && a.meta["DATA TYPE"] === "INFRARED SPECTRUM" && !("XYDATA" in a.meta) && !("FIRSTX" in a.meta), JSON.stringify([a.headerRow, a.meta]));
  // Compressed: SQZ, DIF and DUP, the next line's check value counted once.
  const asdf = ["##TITLE= compressed", "##JCAMP-DX= 5.01", "##XUNITS= NANOMETERS", "##YUNITS= TRANSMITTANCE", "##XFACTOR= 1", "##YFACTOR= 0.01", "##FIRSTX= 1000", "##LASTX= 1006", "##NPOINTS= 7",
    "##XYDATA=(X++(Y..Y))", "1000A00NT%Tk", "1006A08q", "##END="].join("\n");
  const b = P.analyzeFile(asdf, { fname: "c.dx" });
  check("jcamp: ASDF decoded (SQZ, DIF, DUP, the check value)", b.jdx && /ASDF/.test(b.jdx.form) && eq(b.cols[1], [1, 1.05, 1.1, 1.1, 1.1, 1.08, 1]) && eq(b.cols[0], [1000, 1001, 1002, 1003, 1004, 1005, 1006]) && b.headerRow[0] === "Wavelength (nm)", JSON.stringify([b.cols, b.headerRow]));
  const sq = ["##TITLE= squeezed", "##JCAMP-DX= 5.01", "##XUNITS= HZ", "##YUNITS= ARBITRARY UNITS", "##XYDATA=(X++(Y..Y))", "10@a5E5", "13j2", "##END="].join("\n");
  const s = P.analyzeFile(sq, { fname: "s.jdx" });
  check("jcamp: SQZ signs, E read as +5 not an exponent, a difference on the next line, X from the lines when FIRSTX is missing", s.jdx && eq(s.cols[1], [0, -15, 55, 43]) && eq(s.cols[0], [10, 11, 12, 13]) && s.headerRow[1] === "Intensity", JSON.stringify(s.cols));
  const pts = ["##TITLE= peaks", "##JCAMP-DX= 4.24", "##DATA TYPE= RAMAN SPECTRUM", "##XUNITS= 1/CM", "##YUNITS= COUNTS", "##XFACTOR= 1", "##YFACTOR= 2", "##XYPOINTS=(XY..XY)", "100, 1.5; 200, 2.5", "300,3.5 400,?", "##END="].join("\n");
  const c = P.analyzeFile(pts, { fname: "p.jdx" });
  check("jcamp: XYPOINTS pairs, YFACTOR applied, a missing value left empty, Raman shift named", c.jdx && eq(c.cols[0], [100, 200, 300, 400]) && c.cols[1][2] === 7 && c.cols[1][3] == null && c.headerRow[0] === "Raman shift (cm⁻¹)" && c.headerRow[1] === "Counts (counts)", JSON.stringify([c.cols, c.headerRow]));
  const link = ["##TITLE= a linked file", "##JCAMP-DX= 5.01", "##BLOCKS= 2", "##OWNER= A. Chemist", "##TITLE= the structure", "##JCAMP-CS= 3.7", "##END=",
    "##TITLE= the spectrum", "##JCAMP-DX= 5.01", "##XUNITS= MICROMETERS", "##YUNITS= REFLECTANCE", "##FIRSTX= 2", "##LASTX= 3", "##NPOINTS= 3", "##XYDATA=(X++(Y..Y))", "2 10 20 30", "##END=", "##END="].join("\n");
  const d = P.analyzeFile(link, { fname: "l.jdx" });
  check("jcamp: a linked file's first block with data, the outer block's labels kept", d.jdx && eq(d.cols[1], [10, 20, 30]) && eq(d.cols[0], [2, 2.5, 3]) && d.meta["OWNER"] === "A. Chemist" && d.headerRow[0] === "Wavelength (µm)", JSON.stringify([d.cols, d.meta]));
  const nt = P.analyzeFile(["##TITLE= nmr", "##JCAMP-DX= 5.01", "##NTUPLES= NMR SPECTRUM", "##VAR_NAME= FREQUENCY, SPECTRUM/REAL", "##END NTUPLES=", "##END="].join("\n"), { fname: "n.jdx" });
  check("jcamp: NTUPLES refused in words", /in pages \(##NTUPLES/.test(nt.jdxFail || "") && !nt.rows.length, nt.jdxFail);
  const none = P.analyzeFile(["##TITLE= empty", "##JCAMP-DX= 4.24", "##END="].join("\n"), { fname: "e.jdx" });
  check("jcamp: no data refused in words", /no ##XYDATA=/.test(none.jdxFail || ""), none.jdxFail);
  check("jcamp: a text that merely mentions JCAMP is read as text", !P.analyzeFile("note: ##JCAMP is a format\n1 2\n3 4\n5 6", {}).jdx);
}
/* ---------- 15b4. SPC (Thermo Galactic, binary) ---------- */
{
  const eq = (a, b) => a.length === b.length && a.every((v, i) => (v == null && b[i] == null) || Math.abs(v - b[i]) < 1e-6);
  // An SPC file built byte by byte: o.flags, o.fexp, o.ys (per subfile), o.xs (per subfile, with TXYXYS),
  // o.xvals (shared X with TXVALS), o.kind ("f32" | "i32" | "i16"), o.sexp, o.ver.
  const mkSpc = o => {
    const ver = o.ver || 0x4B, le = ver !== 0x4C, ys = o.ys, K = ys.length, w = o.kind === "i16" ? 2 : 4;
    let size = 512 + (o.xvals ? 4 * o.xvals.length : 0); ys.forEach((Y, k) => { size += 32 + (o.xs ? 4 * o.xs[k].length : 0) + w * Y.length; });
    const b = new Uint8Array(size), dv = new DataView(b.buffer);
    b[0] = o.flags || 0; b[1] = ver; b[2] = o.exper || 0; dv.setInt8(3, o.fexp == null ? -128 : o.fexp);
    dv.setUint32(4, o.xs ? 0 : ys[0].length, le); dv.setFloat64(8, o.x0 == null ? 400 : o.x0, le); dv.setFloat64(16, o.x1 == null ? 404 : o.x1, le); dv.setUint32(24, K, le);
    b[28] = o.xt == null ? 1 : o.xt; b[29] = o.yt == null ? 2 : o.yt; dv.setUint32(32, o.date || 0, le);
    const put = (at, s, n) => { for (let i = 0; i < Math.min(n, s.length); i++) b[at + i] = s.charCodeAt(i); };
    put(45, o.source || "", 9); put(88, o.memo || "", 130); if (o.cat) put(218, o.cat, 30);
    let at = 512; if (o.xvals) { o.xvals.forEach((v, i) => dv.setFloat32(at + 4 * i, v, le)); at += 4 * o.xvals.length; }
    ys.forEach((Y, k) => { dv.setInt8(at + 1, o.sexp == null ? (o.fexp == null ? -128 : 0) : o.sexp); dv.setUint32(at + 16, Y.length, le); at += 32;
      if (o.xs) { o.xs[k].forEach((v, i) => dv.setFloat32(at + 4 * i, v, le)); at += 4 * o.xs[k].length; }
      Y.forEach((v, i) => { if (o.kind === "i16") dv.setInt16(at + 2 * i, v, le); else if (o.kind === "i32") dv.setInt32(at + 4 * i, v, le); else dv.setFloat32(at + 4 * i, v, le); }); at += w * Y.length; });
    return b; };
  const viaTable = b => { const sp = P.spcFile(b); return sp.fail ? sp : Object.assign(P.analyzeFile(P.spcTable(sp), { fname: "t.spc" }), { sp }); };
  // date: 2024-03-01 10:05 packed as minutes | hour<<6 | day<<11 | month<<16 | year<<20
  const date = 5 | (10 << 6) | (1 << 11) | (3 << 16) | (2024 << 20);
  let r = viaTable(mkSpc({ ys: [[1, 2, 3, 4, 5]], exper: 4, memo: "Polystyrene, 4 scans", source: "Bench3", date }));
  check("spc: float Y, X evenly from first to last, its types named", r.sp && eq(r.cols[0], [400, 401, 402, 403, 404]) && eq(r.cols[1], [1, 2, 3, 4, 5]) && r.headerRow[0] === "Wavenumber (cm⁻¹)" && r.headerRow[1] === "Absorbance", JSON.stringify([r.cols, r.headerRow]));
  check("spc: its header's fields kept: memo, source, the measured date, the experiment", r.meta.Memo === "Polystyrene, 4 scans" && r.meta.Source === "Bench3" && r.meta.Measured === "2024-03-01 10:05" && r.meta.Experiment === "FT-IR, FT-NIR or FT-Raman", JSON.stringify(r.meta));
  r = viaTable(mkSpc({ ys: [[65536, 131072, -32768]], kind: "i32", fexp: 16, sexp: 0, x0: 1, x1: 3, xt: 13, yt: 4 }));
  check("spc: 32-bit integers scaled by 2^(exp − 32), the file's exponent when the subfile has none; Raman shift and counts", r.sp && eq(r.cols[1], [1, 2, -0.5]) && r.headerRow[0] === "Raman shift (cm⁻¹)" && r.headerRow[1] === "Counts (counts)", JSON.stringify([r.cols, r.headerRow]));
  r = viaTable(mkSpc({ ys: [[-3, 7, 12]], kind: "i16", flags: 1, fexp: 18, sexp: 18 }));
  check("spc: 16-bit integers (TSPREC) scaled by 2^(exp − 16)", r.sp && eq(r.cols[1], [-12, 28, 48]), JSON.stringify(r.cols));
  r = viaTable(mkSpc({ ys: [[1, 2, 3], [4, 5, 6], [7, 8, 9]], flags: 4 | 128, xvals: [1, 2, 4], xt: 3, yt: 128 }));
  check("spc: several subfiles on one uneven X (TMULTI, TXVALS) are one X and a column each", r.sp && r.ncol === 4 && eq(r.cols[0], [1, 2, 4]) && eq(r.cols[3], [7, 8, 9]) && r.headerRow.join("|") === "Wavelength (nm)|Transmittance 1|Transmittance 2|Transmittance 3" && r.meta.Subfiles === "3", JSON.stringify([r.cols, r.headerRow]));
  r = viaTable(mkSpc({ ys: [[1, 2, 3], [5, 6]], xs: [[10, 20, 30], [15, 25]], flags: 4 | 64 | 128 }));
  check("spc: each subfile with its own X (TXYXYS) as X, Y pairs, the shorter one left empty", r.sp && r.ncol === 4 && eq(r.cols[2], [15, 25, null]) && eq(r.cols[3], [5, 6, null]), JSON.stringify(r.cols));
  r = viaTable(mkSpc({ ys: [[1, 2]], flags: 32, cat: "Shift\u0000Signal\u0000" }));
  check("spc: its own axis labels (TALABS)", r.headerRow && r.headerRow.join("|") === "Shift|Signal", JSON.stringify(r.headerRow));
  r = viaTable(mkSpc({ ys: [[1, 2, 3]], ver: 0x4C }));
  check("spc: the big-endian new format", r.sp && eq(r.cols[1], [1, 2, 3]), JSON.stringify(r.cols));
  check("spc: the old format refused in words", /old format \(before 1996\)/.test(P.spcFile(mkSpc({ ys: [[1]], ver: 0x4D })).fail || ""));
  check("spc: a file that ends before its data refused in words", /ends before its data/.test(P.spcFile(mkSpc({ ys: [[1, 2, 3, 4, 5]] }).slice(0, 540)).fail || ""));
  check("spc: too short, and not one, refused in words", /too short/.test(P.spcFile(new Uint8Array(100)).fail) && /not an SPC file/.test(P.spcFile(new Uint8Array(600)).fail));
}
/* ---------- 15b5. OPUS (Bruker, binary) ---------- */
{
  const eq = (a, b) => a.length === b.length && a.every((v, i) => (v == null && b[i] == null) || Math.abs(v - b[i]) < 1e-6);
  // A parameter block: [name, type (0 int, 1 double, 2 string), value], then END.
  const pblock = ps => { const parts = []; ps.forEach(([nm, ty, v]) => { const sz = ty === 0 ? 2 : ty === 1 ? 4 : Math.ceil((String(v).length + 1) / 2) + ((Math.ceil((String(v).length + 1) / 2)) % 2);
      const a = new Uint8Array(8 + 2 * sz), d = new DataView(a.buffer); for (let i = 0; i < 3; i++) a[i] = nm.charCodeAt(i); d.setUint16(4, ty, true); d.setUint16(6, sz, true);
      if (ty === 0) d.setInt32(8, v, true); else if (ty === 1) d.setFloat64(8, v, true); else for (let i = 0; i < String(v).length; i++) a[8 + i] = String(v).charCodeAt(i); parts.push(a); });
    const end = new Uint8Array(8); end.set([69, 78, 68]); parts.push(end); const n = parts.reduce((s, a) => s + a.length, 0), out = new Uint8Array(Math.ceil(n / 4) * 4); let o = 0; parts.forEach(a => { out.set(a, o); o += a.length; }); return out; };
  // A file: blocks [{dt, ch, tt, bytes}] laid after the header and a directory of them.
  const mkOpus = blocks => { const dir = 24, data0 = dir + 12 * blocks.length; let size = data0; blocks.forEach(q => { q.off = size; size += q.bytes.length; });
    const b = new Uint8Array(size), dv = new DataView(b.buffer); b.set([0x0A, 0x0A, 0xFE, 0xFE]); dv.setFloat64(4, 920622, true); dv.setInt32(12, dir, true); dv.setInt32(16, 40, true); dv.setInt32(20, blocks.length, true);
    blocks.forEach((q, i) => { const at = dir + 12 * i; b[at] = q.dt; b[at + 1] = q.ch || 0; b[at + 2] = q.tt || 0; dv.setInt32(at + 4, q.bytes.length / 4, true); dv.setInt32(at + 8, q.off, true); b.set(q.bytes, q.off); });
    return b; };
  const f32 = a => { const u = new Uint8Array(4 * a.length), d = new DataView(u.buffer); a.forEach((v, i) => d.setFloat32(4 * i, v, true)); return u; };
  const file = mkOpus([{ dt: 160, bytes: pblock([["SNM", 2, "PMMA film"], ["CNM", 2, "AB"]]) }, { dt: 48, bytes: pblock([["RES", 1, 4], ["NSS", 0, 32]]) },
    { dt: 7, ch: 4, bytes: f32([9, 9, 9, 9]) }, { dt: 23, ch: 4, bytes: pblock([["NPT", 0, 4], ["FXV", 1, 4000], ["LXV", 1, 3997], ["CSF", 1, 1], ["DXU", 2, "WN"]]) },
    { dt: 15, bytes: f32([0.5, 1, 1.5, 2, 2.5, 0, 0]) }, { dt: 31, bytes: pblock([["NPT", 0, 5], ["FXV", 1, 4000], ["LXV", 1, 3996], ["CSF", 1, 2], ["DXU", 2, "WN"], ["DPF", 0, 1]]) }]);
  const op = P.opusFile(file);
  check("opus: the absorbance block before the single channel, its points scaled, X from FXV to LXV", op && op.kind === "OPUS" && eq(op.xs[0], [4000, 3999, 3998, 3997, 3996]) && eq(op.ys[0], [1, 2, 3, 4, 5]) && op.yn === "Absorbance" && op.xn === "Wavenumber" && op.xu === "cm⁻¹", JSON.stringify(op));
  check("opus: the sample's and acquisition's parameters as the header's fields", op && op.meta.Sample === "PMMA film" && op.meta.Operator === "AB" && op.meta.Resolution === "4" && op.meta["Sample scans"] === "32" && op.meta.Block === "AB", JSON.stringify(op && op.meta));
  const t = P.analyzeFile(P.spcTable(op), { fname: "pmma.0" });
  check("opus: through the import's table, the columns and fields", eq(t.cols[1], [1, 2, 3, 4, 5]) && t.headerRow.join("|") === "Wavenumber (cm⁻¹)|Absorbance" && t.meta.Sample === "PMMA film", JSON.stringify([t.cols, t.headerRow, t.meta]));
  const sc = P.opusFile(mkOpus([{ dt: 7, ch: 4, bytes: f32([9, 8, 7]) }, { dt: 23, ch: 4, bytes: pblock([["NPT", 0, 3], ["FXV", 1, 1], ["LXV", 1, 3], ["DXU", 2, "MI"]]) }]));
  check("opus: a single channel alone, in micrometres", sc && sc.yn === "Single channel" && sc.xu === "µm" && eq(sc.ys[0], [9, 8, 7]), JSON.stringify(sc));
  check("opus: not one is null, so it is read as text", P.opusFile(new Uint8Array(40)) === null);
  check("opus: no spectrum, or a broken directory, refused in words", /no data Kurve can read/.test((P.opusFile(mkOpus([{ dt: 160, bytes: pblock([["SNM", 2, "x"]]) }])) || {}).fail || "")
    && /directory cannot be read/.test((P.opusFile((() => { const b = mkOpus([{ dt: 15, bytes: f32([1, 2]) }]); new DataView(b.buffer).setInt32(12, 9999, true); return b; })()) || {}).fail || ""));
}
/* ---------- 15b6. Princeton Instruments SPE (binary) ---------- */
{
  const eq = (a, b) => a.length === b.length && a.every((v, i) => (v == null && b[i] == null) || Math.abs(v - b[i]) < 1e-6);
  // A WinSpec (version 2) or LightField (version 3) file: o.rows (each xdim values), o.dtype, o.frames, o.coef (polynomial), o.xml.
  const mkSpe = o => { const rows = o.rows, xd = rows[0].length, nf = o.frames || 1, yd = rows.length / nf, W = { 0: 4, 1: 4, 2: 2, 3: 2, 8: 4 }[o.dtype || 0];
    const dataEnd = 4100 + W * xd * rows.length, xmlB = o.xml ? Uint8Array.from(o.xml, c => c.charCodeAt(0)) : null, b = new Uint8Array(dataEnd + (xmlB ? xmlB.length : 0)), dv = new DataView(b.buffer);
    dv.setInt16(0, 6, true); dv.setUint16(42, xd, true); dv.setInt16(108, o.dtype || 0, true); dv.setUint16(656, yd, true); dv.setInt32(1446, nf, true); dv.setFloat32(1992, o.ver || 2.5, true);
    if (!o.ver || o.ver < 3) dv.setUint16(4098, 0x5555, true);
    dv.setFloat32(10, o.exp || 0, true); "15Mar2024".split("").forEach((c, i) => { b[20 + i] = c.charCodeAt(0); }); "103045".split("").forEach((c, i) => { b[172 + i] = c.charCodeAt(0); });
    dv.setFloat32(36, -70, true); if (o.laser) dv.setFloat64(3311, o.laser, true); (o.comment || "").split("").forEach((c, i) => { b[200 + i] = c.charCodeAt(0); });
    if (o.coef) { b[3101] = o.coef.length - 1; o.coef.forEach((v, k) => dv.setFloat64(3263 + 8 * k, v, true)); }
    rows.forEach((Y, r) => Y.forEach((v, i) => { const at = 4100 + W * (r * xd + i); [dv.setFloat32, dv.setInt32, dv.setInt16, dv.setUint16, null, null, null, null, dv.setUint32][o.dtype || 0].call(dv, at, v, true); }));
    if (xmlB) { b.set(xmlB, dataEnd); dv.setUint32(678, dataEnd, true); }
    return b; };
  let s = P.speBinFile(mkSpe({ rows: [[10, 20, 30, 40]], coef: [500, 0.5, 0.001], exp: 2, laser: 532.1, comment: "Si wafer" }));
  check("spe: version 2, float counts, X from its calibration polynomial in the pixel number from 1", s && s.kind === "SPE" && eq(s.xs[0], [500.501, 501.004, 501.509, 502.016]) && eq(s.ys[0], [10, 20, 30, 40]) && s.xn === "Wavelength" && s.xu === "nm" && s.yn === "Counts", JSON.stringify(s));
  check("spe: its exposure, date and time, detector temperature, laser line and comment as fields", s && s.meta.Exposure === "2 s" && s.meta.Measured === "2024-03-15 10:30:45" && s.meta["Detector temperature"] === "-70 °C" && s.meta.Laser === "532.1 nm" && s.meta.Comment === "Si wafer", JSON.stringify(s && s.meta));
  s = P.speBinFile(mkSpe({ rows: [[1, 2, 3], [4, 5, 6]], dtype: 3 }));
  check("spe: 16-bit unsigned, two rows as two columns, X by pixel without a calibration", s && s.ys.length === 2 && eq(s.ys[1], [4, 5, 6]) && eq(s.xs[0], [1, 2, 3]) && s.xn === "Pixel" && s.meta.Rows === "2 rows, 1 frame", JSON.stringify(s));
  s = P.speBinFile(mkSpe({ rows: [[7, 8, 9], [1, 1, 1]], frames: 2, dtype: 1 }));
  check("spe: 32-bit integers, two frames of one row", s && s.ys.length === 2 && eq(s.ys[0], [7, 8, 9]), JSON.stringify(s));
  s = P.speBinFile(mkSpe({ rows: [[5, 6, 7]], ver: 3, dtype: 8, xml: '<SpeFormat><Calibrations><WavelengthMapping><Wavelength xml:space="preserve">785.5,786,786.5</Wavelength></WavelengthMapping></Calibrations></SpeFormat>' }));
  check("spe: version 3, 32-bit unsigned, X from its XML footer's wavelengths", s && eq(s.xs[0], [785.5, 786, 786.5]) && eq(s.ys[0], [5, 6, 7]) && s.xu === "nm", JSON.stringify(s));
  const t = P.analyzeFile(P.spcTable(P.speBinFile(mkSpe({ rows: [[10, 20, 30, 40]], coef: [500, 0.5] }))), { fname: "si.spe" });
  check("spe: through the import's table", eq(t.cols[1], [10, 20, 30, 40]) && t.headerRow.join("|") === "Wavelength (nm)|Counts (counts)", JSON.stringify([t.cols, t.headerRow]));
  check("spe: Maestro's text .Spe is not taken for one", P.speBinFile(Uint8Array.from(("$SPEC_ID:\nSoil\n$DATA:\n0 3\n" + "1\n".repeat(3000)).split(""), c => c.charCodeAt(0))) === null);
  check("spe: a data type it does not read, and a file that ends early, refused in words", /data type \(5\)/.test((P.speBinFile((() => { const b = mkSpe({ rows: [[1, 2]] }); new DataView(b.buffer).setInt16(108, 5, true); return b; })()) || {}).fail || "")
    && /ends before its data/.test((P.speBinFile(mkSpe({ rows: [[1, 2, 3, 4]] }).slice(0, 4104)) || {}).fail || ""));
}
/* ---------- 15b2. analysers' own formats: Maestro and IAEA .Spe, N42 ---------- */
{
  const counts = Array.from({ length: 1024 }, (_, i) => Math.round(30 + 900 * Math.exp(-0.5 * ((i - 400) / 3) ** 2)));
  const spe = ["$SPEC_ID:", "Soil sample 7, HPGe", "$SPEC_REM:", "DET# 1", "$DATE_MEA:", "03/14/2024 09:05:07", "$MEAS_TIM:", "3600 3712", "$DATA:", "0 1023",
    ...counts.map(v => "       " + v), "$ROI:", "0", "$PRESETS:", "Live Time", "3600", "0", "$ENER_FIT:", "0.155 0.4521", "$MCA_CAL:", "3", "1.2E-01 4.52E-01 1.1E-07 keV", "$SHAPE_CAL:", "3", "1 0 0"].join("\r\n") + "\r\n";
  const f = P.analyzeFile(spe, { fname: "soil7.Spe" });
  check("spe: the counts are one column of 1024 channels", f.single && f.rows.length === 1024 && f.cols[0][400] === counts[400], f.rows.length);
  check("spe: live and real time, the date year first, the title", f.tka && f.tka.live === 3600 && f.tka.real === 3712 && f.meta.Measured === "2024-03-14 09:05:07" && f.meta.Title === "Soil sample 7, HPGe", JSON.stringify([f.tka, f.meta]));
  check("spe: the calibration from $MCA_CAL, with its unit (over $ENER_FIT)", f.mca && f.mca.cal && f.mca.cal.co.join() === "0.12,0.452,1.1e-7" && f.mca.cal.unit === "keV", JSON.stringify(f.mca && f.mca.cal));
  check("spe: channels from the first written", f.mca.ch0 === 0);
  const iaea = ["$SPEC_ID:", "", "$MEAS_TIM:", "100 120", "$DATA:", "10 13", "5 6", "7 8", "$ENER_FIT:", "1.5 0.25"].join("\n");
  const g = P.analyzeFile(iaea, { fname: "x.spe" });
  check("spe: counts several on a line, from channel 10, the calibration from $ENER_FIT", g.rows.length === 4 && g.mca.ch0 === 10 && g.cols[0].join() === "5,6,7,8" && g.mca.cal.co.join() === "1.5,0.25,0", JSON.stringify([g.cols[0], g.mca]));
  check("spe: a file named .spe without the tags is read as text", !P.analyzeFile("1\n2\n3\n", { fname: "y.spe" }).mca);
  const n42 = `<?xml version="1.0"?><RadInstrumentData xmlns="http://physics.nist.gov/N42/2011/N42"><EnergyCalibration id="ec"><CoefficientValues>-0.5 1.465 0</CoefficientValues></EnergyCalibration>
<RadMeasurement id="m"><StartDateTime>2023-11-02T14:30:00Z</StartDateTime><RealTimeDuration>PT310.5S</RealTimeDuration>
<Spectrum id="s1"><LiveTimeDuration>PT5M</LiveTimeDuration><ChannelData compressionCode="CountedZeroes">0 3 7 9 0 2 4</ChannelData></Spectrum>
<Spectrum id="s2"><LiveTimeDuration>PT1S</LiveTimeDuration><ChannelData>1 2</ChannelData></Spectrum></RadMeasurement></RadInstrumentData>`;
  const h = P.analyzeFile(n42, { fname: "survey.n42" });
  check("n42: CountedZeroes unfolded, the longest spectrum", h.mca && h.cols[0].join() === "0,0,0,7,9,0,0,4", h.cols[0] && h.cols[0].join());
  check("n42: durations read (PT5M, PT310.5S), the start, the coefficients", h.tka && h.tka.live === 300 && h.tka.real === 310.5 && h.meta.Measured === "2023-11-02T14:30:00Z" && h.mca.cal.co.join() === "-0.5,1.465,0", JSON.stringify([h.tka, h.mca.cal, h.meta.Measured]));
  const old = `<N42InstrumentData><Measurement><Spectrum><LiveTime>PT60S</LiveTime><RealTime>PT61S</RealTime><Calibration Type="Energy"><Equation><Coefficients>0 3 0</Coefficients></Equation></Calibration><ChannelData>4 5 6</ChannelData></Spectrum></Measurement></N42InstrumentData>`;
  const k = P.analyzeFile(old, { fname: "old.xml" });
  check("n42 (2006): LiveTime, Coefficients", k.mca && k.tka.live === 60 && k.mca.cal.co.join() === "0,3,0" && k.cols[0].join() === "4,5,6", JSON.stringify(k.mca));
}

/* ---------- 15c. a list of known lines, as people write them ---------- */
{
  const L = P.parseLineList(["# my literature values", "Nuclide, E (keV), I (%)", "Bi-214, 609.312, 45.49", "609.32  Pb-214?", "²¹⁴Bi;1120,29;14,9", "K 40 1460.82", "Ra 226 186.21 3.64", "1764.5\tBi-214", "2614.511", "", "Tl-208 583.187 85"].join("\n"));
  const it = L.items;
  check("lines: a header without a number is skipped and counted", L.skipped === 1 && it.length === 8, `${L.skipped} skipped, ${it.length} read`);
  check("lines: name, energy, intensity in that order", it[0].name === "Bi-214" && close(it[0].x, 609.312) && close(it[0].i, 45.49), JSON.stringify(it[0]));
  check("lines: energy first, then the name", close(it[1].x, 609.32) && it[1].name === "Pb-214?", JSON.stringify(it[1]));
  check("lines: semicolons and decimal commas", it[2].name === "²¹⁴Bi" && close(it[2].x, 1120.29) && close(it[2].i, 14.9), JSON.stringify(it[2]));
  check("lines: a mass number after the symbol stays in the name", it[3].name === "K 40" && close(it[3].x, 1460.82) && it[4].name === "Ra 226" && close(it[4].x, 186.21) && close(it[4].i, 3.64), JSON.stringify([it[3], it[4]]));
  check("lines: a tab between energy and name", close(it[5].x, 1764.5) && it[5].name === "Bi-214", JSON.stringify(it[5]));
  check("lines: a bare number is named by itself", close(it[6].x, 2614.511) && it[6].name === "2614.511", JSON.stringify(it[6]));
  check("lines: whole-number intensity after a decimal energy", close(it[7].x, 583.187) && it[7].i === 85, JSON.stringify(it[7]));
}

/* ---------- 15d. a list of values typed for a fill ---------- */
{
  const F = (t) => P.parseFillList(t);
  const eq = (a, b) => a.length === b.length && a.every((v, i) => close(v, b[i]));
  check("fill list: spaces", eq(F("1 2 3").vals, [1, 2, 3]), JSON.stringify(F("1 2 3")));
  check("fill list: commas alone separate", eq(F("1,2,3").vals, [1, 2, 3]), JSON.stringify(F("1,2,3")));
  check("fill list: comma and space", eq(F("1, 2, 3").vals, [1, 2, 3]), JSON.stringify(F("1, 2, 3")));
  check("fill list: decimal commas between spaces", eq(F("1,5 2,5").vals, [1.5, 2.5]), JSON.stringify(F("1,5 2,5")));
  check("fill list: semicolons, lines, a typographic minus, an exponent", eq(F("1;2\n−2 3e2").vals, [1, 2, -2, 300]), JSON.stringify(F("1;2\n−2 3e2")));
  const b = F("1 two 3");
  check("fill list: a word is not a number, and is named", eq(b.vals, [1, 3]) && b.bad.length === 1 && b.bad[0] === "two", JSON.stringify(b));
  check("fill list: nothing typed", F("  ").vals.length === 0 && F("").bad.length === 0);
  check("full-width digits and signs, as an input method types them", close(P.toNumber("\uFF11\uFF12", "."), 12) && close(P.toNumber("\uFF11\uFF12,\uFF15", ","), 12.5) && close(P.toNumber("\uFF0D\uFF13\uFF0E\uFF15\uFF45\uFF12", "."), -350), [P.toNumber("\uFF11\uFF12", "."), P.toNumber("\uFF0D\uFF13\uFF0E\uFF15\uFF45\uFF12", ".")].join(" "));
}

/* ---------- 16. two blocks: the longer one wins ---------- */
{
  const text = ["x,y", "1,1", "2,2", "", "# second run", "x,y", "10,10", "11,11", "12,12", "13,13"].join("\n");
  const f = P.analyzeFile(text);
  check("two blocks: longer chosen", f.rows.length === 4, f.rows.length);
  check("two blocks: starts at 10", close(f.cols[0][0], 10), f.cols[0][0]);
}

/* ---------- 17. a comma file is not mistaken for comma decimals ---------- */
{
  const f = P.analyzeFile("x,y\n1.5,2.5\n2.5,3.5\n3.5,4.5\n");
  check("us csv: decimal is point", f.dec === ".", f.dec);
  check("us csv: 2 columns", f.ncol === 2, f.ncol);
  check("us csv: value", close(f.cols[1][0], 2.5), f.cols[1][0]);
}

/* ---------- 18. empty and junk-only input ---------- */
{
  check("empty input", P.analyzeFile("").rows.length === 0);
  check("prose only", P.analyzeFile("hello there\nthis is not data\n").rows.length === 0);
}

/* ---------- 19. a pasted European column must not split on its own decimals ---------- */
{
  // This shipped as a silent 10^5 corruption: "0,01937" became two columns.
  const pasted = "0,01937\n0,02238\n0,02242\n0,01988\n0,02011\n";
  const f = P.analyzeFile(pasted);
  check("euro paste: one column", f.ncol === 1, `${f.ncol} columns, delim ${JSON.stringify(f.delim)}`);
  check("euro paste: value preserved", close(f.cols[0][0], 0.01937), f.cols[0][0]);
  check("euro paste: no zero column", !(f.cols[1] && f.cols[1].every(v => v === 0)));
  // with a header line too
  const withHead = P.analyzeFile("Absorbance\n0,01937\n0,02238\n0,02242\n");
  check("euro paste: header kept", withHead.headerRow && withHead.headerRow[0] === "Absorbance",
    JSON.stringify(withHead.headerRow));
  check("euro paste: header does not eat a row", withHead.rows.length === 3, withHead.rows.length);
  // a genuine two-column comma file must still parse as two columns
  const real = P.analyzeFile("x,y\n1.5,2.5\n2.5,3.5\n3.5,4.5\n");
  check("euro paste: real CSV unaffected", real.ncol === 2 && close(real.cols[1][0], 2.5), real.ncol);
  // and a genuine comma file whose values happen to be integers
  const ints = P.analyzeFile("10,20\n11,21\n12,22\n");
  check("euro paste: integer CSV still two columns", ints.ncol === 2, ints.ncol);
}

/* ---------- 20. metadata with several fields on one line ---------- */
{
  const text = ["##TITLE= PET film", "##XUNITS= 1/cm; YUNITS= ABSORBANCE", "##NPOINTS= 3",
    "x,y", "1,2", "2,3", "3,4"].join("\n");
  const f = P.analyzeFile(text);
  check("meta: split on semicolon", f.meta["XUNITS"] === "1/cm" && f.meta["YUNITS"] === "ABSORBANCE",
    JSON.stringify(f.meta));
  check("meta: plain fields still work", f.meta["TITLE"] === "PET film", JSON.stringify(f.meta));
  check("meta: a value containing a semicolon survives",
    P.analyzeFile("##NOTE= a; b\nx,y\n1,2\n2,3\n").meta["NOTE"] === "a; b",
    JSON.stringify(P.analyzeFile("##NOTE= a; b\nx,y\n1,2\n2,3\n").meta));
}

/* ---------- 21. absorbance is a quantity, not arbitrary units ---------- */
{
  check("units: absorbance is not a.u.", P.splitColName("Absorbance").unit === "",
    JSON.stringify(P.splitColName("Absorbance")));
  check("units: explicit unit in brackets still wins",
    P.splitColName("Absorbance (a.u.)").unit === "a.u.");
  check("units: wavenumber still inferred", P.splitColName("Raman shift").unit === "cm⁻¹");
}

/* ---------- 21b. dates and times are numbers ---------- */
{
  const f = P.analyzeFile("Time,Temp,Signal\n2024-03-01 12:00:00,21.5,0.12\n2024-03-01 12:05:00,21.7,0.15\n2024-03-01 12:10:00,21.9,0.19\n2024-03-01 12:15:00,22.0,0.22\n");
  check("dates: a date-time column is seconds since 1970 (UTC)", f.cols[0][0] === Date.UTC(2024, 2, 1, 12) / 1000 && f.cols[0][1] - f.cols[0][0] === 300, JSON.stringify(f.cols[0]));
  check("dates: the column is known as dates, and is X", f.tkind[0] === "date" && f.tkind[1] === null && f.roles[0] === "x", JSON.stringify([f.tkind, f.roles]));
  const g = P.analyzeFile("t\ty\n12:00:00\t1\n12:00:30\t2\n12:01:00\t3\n12:01:30\t4\n");
  check("times: h:mm:ss is seconds, and the column is times", g.cols[0][1] === 43230 && g.tkind[0] === "time", JSON.stringify([g.cols[0], g.tkind]));
  const h = P.analyzeFile("Date;Value\n2024-03-01;5\n2024-03-02;6\n2024-03-03;7\n2024-03-04;8\n");
  check("dates: a file that starts with dates is read", h.rows.length === 4 && h.cols[0][1] - h.cols[0][0] === 86400, JSON.stringify(h.cols));
  const w = P.analyzeFile("2024-03-01 06:00 1.5\n2024-03-01 07:00 1.7\n2024-03-01 08:00 1.6\n2024-03-01 09:00 1.9\n");
  check("dates: a date and its time split by a space stay one field", w.ncol === 2 && w.cols[0][1] - w.cols[0][0] === 3600, JSON.stringify([w.ncol, w.cols]));
  check("dates: a zone offset is taken off", P.toNumber("2024-03-01T12:00:00+02:00") === Date.UTC(2024, 2, 1, 10) / 1000 && P.toNumber("2024-03-01T12:00:00Z") === Date.UTC(2024, 2, 1, 12) / 1000);
  check("dates: not a date when it cannot be one", P.toNumber("2024-13-01") === null && P.toNumber("12:75") === null && P.toNumber("03/01/2024") === null);
  check("dates: ordinary numbers are untouched", P.toNumber("2024") === 2024 && P.toNumber("1,5", ",") === 1.5 && P.toNumber("-0.5") === -0.5);
}

/* ---------- 21b. a units row, and files with no X (UX_SPEC 3.7) ---------- */
{
  const u = P.analyzeFile("Time;Sample A;Sample B;Sample C\nh;OD600;OD600;OD600\n0,0;0,112;0,093;0,085\n1,0;0,140;0,114;0,095\n2,0;0,174;0,137;0,119\n3,0;0,215;0,160;0,140\n");
  check("units row: the names come from the line above it", u.headerRow.join("|") === "Time (h)|Sample A (OD600)|Sample B (OD600)|Sample C (OD600)", u.headerRow.join("|"));
  check("units row: split back into name and unit", P.splitColName(u.headerRow[1]).long === "Sample A" && P.splitColName(u.headerRow[1]).unit === "OD600");
  check("units row: the data still start after it", u.rows.length === 4 && u.cols[1][0] === 0.112, JSON.stringify(u.cols[1]));
  const u2 = P.analyzeFile("Wavelength,Absorbance\n(nm),a.u.\n400,0.1\n410,0.2\n420,0.3\n430,0.25\n");
  check("units row: brackets and a.u.", u2.headerRow.join("|") === "Wavelength (nm)|Absorbance (a.u.)", u2.headerRow.join("|"));
  const u3 = P.analyzeFile("Raman shift (cm-1),Intensity (counts)\nx,y\n100,1\n101,2\n102,3\n103,2\n");
  check("units row: a second line of names is not units", u3.headerRow.join("|") === "x|y", u3.headerRow.join("|"));
  const u4 = P.analyzeFile("Energy,Rate\nkeV,counts/s\n1,5\n2,7\n3,6\n4,9\n");
  check("units row: keV and counts/s", u4.headerRow.join("|") === "Energy (keV)|Rate (counts/s)", u4.headerRow.join("|"));
  const g = P.analyzeFile("Control,Placebo,Drug\n310,322,301\n295,340,288\n330,301,295\n301,315,310\n288,333,279\n");
  check("no X: groups side by side are every one a Y", g.roles.join() === "y,y,y" && P.detectRoles(g.headerRow, g.cols).xi === -1, g.roles.join());
  // Repeats side by side, the first of which rises all the way: no axis (COVERAGE_SPEC C.10).
  { const up = [1, 2.1, 3.3, 4.2, 5.6, 6.1], dn = [3, 1, 4, 1.5, 5, 9], x = (...H) => P.detectRoles(H, H.map((h, i) => i % 2 ? dn : up)).xi; check("ctrl 1, ctrl 2, ctrl 3: repeats, none of them X, though the first rises", x("ctrl 1", "ctrl 2", "ctrl 3") === -1 && x("run_01 (V)", "run_02 (V)", "run_03 (V)", "run_04 (V)") === -1); check("…beside an axis of their own", x("Dose", "ctrl 1", "ctrl 2", "ctrl 3") === 0);
    check("names that say nothing, two columns, and pairs of X and Y are read as before", x("Column 1", "Column 2", "Column 3") === 0 && x("CH1", "CH2", "CH3") === 0 && x("run 1", "run 2") === 0 && x("X1", "Y1", "X2", "Y2") === 0 && x("T1", "T2", "T3") === 0 && x("1", "2", "3") === 0, [x("Column 1", "Column 2", "Column 3"), x("CH1", "CH2", "CH3"), x("run 1", "run 2"), x("X1", "Y1", "X2", "Y2"), x("T1", "T2", "T3"), x("1", "2", "3")].join()); }
  const n = P.analyzeFile("Temperature,Yield\n40,3.1\n20,2.2\n30,2.9\n25,2.5\n35,3.0\n");
  check("no X: a column named as an axis is X even unsorted", n.roles.join() === "x,y", n.roles.join());
  const m = P.analyzeFile("t,y\n0,5\n1,4\n2,3.5\n3,3.1\n");
  check("no X: a column that rises is X as before", m.roles.join() === "x,y", m.roles.join());
  // A radius read from 280 down to 50 with jitter (the user's report of 19.11): not steady, still the axis.
  { let s0 = 3; const rnd = () => { s0 = (s0 * 16807) % 2147483647; return s0 / 2147483647 - 0.5; }; const rows = [];
    for (let r = 280; r >= 50; r -= 1) { const rr = r + 3 * rnd(); rows.push(rr.toFixed(2) + "," + (100 * Math.exp(-(((rr - 150) / 18) ** 2)) + 20).toFixed(3)); }
    const j = P.analyzeFile("Pos,Signal\n" + rows.join("\n"));
    check("no X: a first column running one way apart from noise is X", j.roles.join() === "x,y" && P.nearOneWay(j.cols[0]) === -1, j.roles.join());
    const k = P.analyzeFile("Radius (mm),B\n" + rows.join("\n"));
    check("no X: radius names an axis", k.roles.join() === "x,y", k.roles.join()); }
  check("nearOneWay: rising with a swap of neighbours, falling, a loop, groups, short", P.nearOneWay([1, 2, 4, 3, 5, 6, 7, 8, 9, 10, 11]) === 1 && P.nearOneWay([9, 8, 7, 6, 5, 4, 3, 2, 1]) === -1
    && P.nearOneWay(Array.from({ length: 40 }, (_, i) => Math.cos(i * Math.PI / 20))) === 0 && P.nearOneWay([310, 295, 330, 301, 288, 305, 299, 312, 290]) === 0 && P.nearOneWay([1, 3, 2]) === 0);
  const th = P.analyzeFile("I\t2θ (deg)\n" + Array.from({ length: 30 }, (_, i) => `${(Math.sin(i) + 2).toFixed(3)}\t${(10 + i * 0.5 + (i % 3 ? 0.9 : -0.9)).toFixed(2)}`).join("\n"));
  check("no X: 2θ names an axis (a Greek letter ends a name)", th.roles.join() === "y,x", th.roles.join());
  const e = P.analyzeFile("A,A err,B\n5,0.1,7\n3,0.2,9\n6,0.1,8\n4,0.2,6\n");
  check("no X: error columns are still errors", e.roles.join() === "y,e,y", e.roles.join());
}

/* ---------- 21c. files as instruments write them (the user's report of 15.12: some files of a run came in with a column of
   row numbers in place of their X) ---------- */
{
  const N = (n, f) => Array.from({ length: n }, (_, i) => f(i)).join("\n");
  const sp = i => 1000 + Math.round(300 * Math.exp(-(((i - 40) / 6) ** 2)));
  // A header of names and values longer than a short scan: the scan is the data, the header its fields, no names row.
  const a = P.analyzeFile(N(120, i => `Key ${i}\t${(i * 1.5).toFixed(1)}`) + "\n" + N(30, i => (400 + i * 0.5).toFixed(2) + "\t" + sp(i)));
  check("a long header of names and values over a short scan: the 30 rows of the scan", a.rows.length === 30 && a.cols[0][0] === 400 && a.roles.join() === "x,y" && a.headerRow === null, `${a.rows.length} ${a.roles} ${JSON.stringify(a.headerRow)}`);
  check("…and the header's lines its fields", a.meta["Key 0"] === "0.0" && a.meta["Key 39"] === "58.5", JSON.stringify(Object.keys(a.meta).slice(0, 3)));
  // The same, its names two words apart: not read as three columns split on spaces.
  const a2 = P.analyzeFile(N(80, i => `Parameter ${i + 1}\t${(i * 1.25).toFixed(2)}`) + "\n" + N(30, i => (500 + i * 0.5).toFixed(2) + "\t" + sp(i)));
  check("…names of two words: tabs, two columns, the scan", a2.delim === "\t" && a2.ncol === 2 && a2.rows.length === 30 && a2.cols[0][0] === 500, `${JSON.stringify(a2.delim)} ${a2.ncol} ${a2.rows.length}`);
  const a3 = P.analyzeFile(N(80, i => `Parameter ${i + 1}\t${(i * 1.25).toFixed(2)}`) + "\n" + N(200, i => (500 + i * 0.5).toFixed(2) + "\t" + sp(i)));
  check("…the header's last line is not the columns' names", a3.headerRow === null && a3.rows.length === 200, JSON.stringify(a3.headerRow));
  const h = P.analyzeFile("#Acq. time (s)=\t1\n#Laser (nm)=\t532.17\n#Date=\t08.12.2026 10:37\n" + N(40, i => (100 + i * 3.1).toFixed(3) + "\t" + sp(i)));
  check("LabSpec's #Date=\t…, the line above the data, is a field, not the columns' names", h.headerRow === null && h.meta.Date === "08.12.2026 10:37" && h.rows.length === 40, JSON.stringify([h.headerRow, h.meta.Date]));
  // An index first: the pixels are kept as data, the wavelength is X.
  const px = P.analyzeFile("Pixel\tWavelength\tIntensity\n" + N(60, i => (i + 1) + "\t" + (456.75 + i * 0.21).toFixed(3) + "\t" + sp(i)));
  check("Pixel, Wavelength, Intensity: the pixels data, the wavelength X", px.roles.join() === "d,x,y", px.roles.join());
  const px2 = P.analyzeFile(N(60, i => i + "\t" + (456.75 + i * 0.21).toFixed(3) + "\t" + sp(i)));
  check("…unnamed, counted from 0, the same", px2.roles.join() === "d,x,y", px2.roles.join());
  const lf = P.analyzeFile("Frame,Row,Column,Wavelength,Intensity\n" + N(60, i => "1,0," + i + "," + (456.75 + i * 0.21).toFixed(3) + "," + sp(i)));
  check("LightField's Frame, Row, Column: data (an index, and one value on every line), the wavelength X", lf.roles.join() === "d,d,d,x,y", lf.roles.join());
  const pc = P.analyzeFile("Pixel\tCounts\n" + N(60, i => (i + 1) + "\t" + sp(i)));
  check("…two columns, Pixel and Counts: the pixels are X, nothing else runs one way", pc.roles.join() === "x,y", pc.roles.join());
  const tm = P.analyzeFile("Time\tTemperature\tPressure\n" + N(60, i => i + "\t" + (20 + i * 0.37).toFixed(2) + "\t" + (1 + Math.sin(i)).toFixed(3)));
  check("…a time counted in whole seconds, named so, stays X beside a temperature rising", tm.roles.join() === "x,y,y", tm.roles.join());
  // A sweep there and back is the axis; measurements side by side still are not.
  const sw = P.analyzeFile(N(60, i => (i < 30 ? i * 2 : 118 - (i - 30) * 2).toFixed(1) + "\t" + (sp(i) + (i % 3) * 7)));
  check("a sweep up and down: the first column is X", sw.roles.join() === "x,y", sw.roles.join());
  const lp = P.analyzeFile("H (A/m)\tM\n" + N(201, k => { const v = 100 * Math.cos(k * Math.PI / 100); return v.toFixed(3) + "\t" + Math.tanh((v + (k < 100 ? -20 : 20)) / 20).toFixed(4); }));
  check("…a hysteresis loop: H is X", lp.roles.join() === "x,y", lp.roles.join());
  // A decimal mark for each column: Andor's comma in the wavelength and point in the counts.
  const m1 = P.analyzeFile(N(30, i => (456.75363 + i * 0.21256).toFixed(5).replace(".", ",") + "\t" + (i % 3 ? (229.053 + i).toFixed(3) : (22900.5 + i).toFixed(1))));
  check("a comma in X and a point in Y: each read with its own (229.053, not 229 053)", m1.cdec.join() === ",,." && m1.cols[1][1] === 230.053 && m1.cols[1][0] === 22900.5 && m1.cols[0][0] === 456.75363, `${m1.cdec} ${m1.cols[1].slice(0, 2)}`);
  const m2 = P.analyzeFile(N(30, i => (456.75363 + i * 0.21256).toFixed(5).replace(".", ",") + "\t" + (i % 3 ? String(22900 + i) : "2.3548e+06")));
  check("…counts written 2.3548e+06 among whole numbers", m2.cols[1][0] === 2354800 && m2.cols[1][1] === 22901, m2.cols[1].slice(0, 2).join());
  const m3 = P.analyzeFile(N(30, i => (456.125 + i * 0.25).toFixed(3).replace(".", ",") + "\t" + (1000 + i)));
  check("a wavelength to three decimals with a comma, no point anywhere: 456.125, not 456 125", m3.dec === "," && m3.cols[0][0] === 456.125, `${m3.dec} ${m3.cols[0][0]}`);
  const m4 = P.analyzeFile(N(30, i => (456.125 + i * 0.25).toFixed(3).replace(".", ",") + "\t" + (i % 4 ? String(22900 + i) : "2.3548e+06")));
  check("…and beside counts written with a point", m4.cols[0][0] === 456.125 && m4.cols[1][0] === 2354800, `${m4.cols[0][0]} ${m4.cols[1][0]}`);
  const us = P.analyzeFile("a\tb\n" + N(30, i => (1000 + i * 25).toLocaleString("en-US") + ".5\t" + (i * 1.5).toFixed(1)));
  check("…US thousands with a decimal point stay US (1,025.5)", us.dec === "." && us.cols[0][1] === 1025.5, `${us.dec} ${us.cols[0][1]}`);
}

/* ---------- 22. a large file stays quick ---------- */
{
  let text = "x,y\n";
  for (let i = 0; i < 50000; i++) text += `${(i * 0.1).toFixed(2)},${Math.sin(i / 100).toFixed(5)}\n`;
  const t0 = Date.now();
  const f = P.analyzeFile(text);
  const ms = Date.now() - t0;
  check("large: all rows", f.rows.length === 50000, f.rows.length);
  check("large: under 2s", ms < 2000, `${ms}ms`);
  results.push(["note", `50k rows parsed in ${ms}ms`, ""]);
}

/* ---- Text kept (FOUNDATION_SPEC 1.2b) ---- */
{ const r = P.analyzeFile("Sample,Time,Signal\nA1,0,1.2\nA2,1,1.5\nB1,2,1.9\nB2,3,2.4\nC1,4,3.1\nC2,5,3.9\n");
  check("names beside values: one block of six rows, the names kept as text", r.rows.length === 6 && r.txt[0] && r.txt[0][0] === "A1" && r.txt[0][5] === "C2" && r.cols[2][5] === 3.9, JSON.stringify([r.rows.length, r.txt[0]])); }
{ const r = P.analyzeFile("x,y\n1,0.52\n2,n/a\n3,<0.01\n4,0.61\n5,0.73\n6,0.81\n7,0.94\n");
  check("\"n/a\" and \"<0.01\" among numbers stay in the block as text cells", r.rows.length === 7 && r.cols[1][1] === null && r.txt[1][1] === "n/a" && r.txt[1][2] === "<0.01" && r.cols[1][3] === 0.61, JSON.stringify([r.rows.length, r.txt[1]])); }
{ const r = P.analyzeFile('Name,Value\n"Smith, J.",1.5\n"Lee, K.",2.5\n"Ng, A.",3.5\n"Ode, B.",4.5\n"Paz, C.",5.5\n');
  check("a quoted field with a comma in it is one text field", r.ncol === 2 && r.txt[0] && r.txt[0][0] === "Smith, J." && r.cols[1][4] === 5.5, JSON.stringify([r.ncol, r.txt[0]])); }
{ const r = P.analyzeFile("ID,Mass\n007,1.5\n008,1.7\n009,1.6\n010,1.9\n011,2.0\n012,2.2\n");
  const f = P.colFields(r, 0);
  check("a column of IDs like 007 keeps its fields as written, for a column kept as text", f.length === 6 && f[0] === "007" && f[5] === "012", JSON.stringify(f)); }
{ const r = P.analyzeFile("t,c,Notes\n0,1.0,start\n1,1.4,\n2,1.9,bubble seen\n3,2.5,\n4,3.2,re-zeroed\n5,4.0,end\n");
  check("a file whose last column is notes: one block, the notes as text, the empty ones empty", r.rows.length === 6 && r.txt[2][0] === "start" && !(1 in r.txt[2]) && r.txt[2][4] === "re-zeroed" && r.cols[1][5] === 4.0, JSON.stringify([r.rows.length, r.txt[2]])); }
{ const r = P.analyzeFile("x,y\n1,2\n2,4\n3,6\n4,8\n5,10\n");
  check("a file of numbers has no text cells", r.txt.every(t => !t), JSON.stringify(r.txt)); }


/* ---- Excel workbooks (SHEET_SPEC 3.7) ----
   Every cell of the workbooks in tools/ref/xlsx/ against openpyxl's reading of it (fixtures/xlsx.json;
   openpyxl leaves _xHHHH_ as written, where Excel and Kurve read the character it stands for). */
{ const fx = JSON.parse(readFileSync(join(here, "ref", "fixtures", "xlsx.json"), "utf8")).cases;
  const unx = s => s.replace(/_x([0-9A-Fa-f]{4})_/g, (m, h) => String.fromCharCode(parseInt(h, 16)));
  for (const c of fx) {
    const u = new Uint8Array(readFileSync(join(here, "ref", "xlsx", c.file))), b = P.xlsxRead(u), w = c.want;
    if (w.fail) { check(`xlsx ${c.file}: refused as ${w.fail}`, b.fail && b.fail.includes(w.fail), b.fail || "read"); continue; }
    if (b.fail) { check(`xlsx ${c.file}: read`, false, b.fail); continue; }
    check(`xlsx ${c.file}: its sheets and the date system`, b.d1904 === w.d1904 && b.sheets.length === w.sheets.length && w.sheets.every((s, i) => b.sheets[i].name === s.name && b.sheets[i].hidden === s.hidden && b.sheets[i].frozen === s.frozen),
      JSON.stringify([b.d1904, b.sheets.map(s => [s.name, s.hidden, s.frozen])]));
    w.sheets.forEach((s, i) => { const sh = b.sheets[i]; let bad = [];
      for (const [r, col, k, v] of s.cells) { const g = sh.cols[col] && sh.cols[col][r];
        const ok = k === "n" || k === "b" ? typeof g === "number" && g === v : k === "s" ? g === unx(v) : k === "e" ? g === v : k === "d" ? g && g.k === "date" && Math.abs(g.d - v) <= 1e-3 : g && g.k === "time" && Math.abs(g.d - v) <= 1e-3;
        if (!ok) bad.push(`${String.fromCharCode(65 + col)}${r + 1} ${k} ${JSON.stringify(v)} got ${JSON.stringify(g)}`); }
      check(`xlsx ${c.file} › ${s.name}: ${s.cells.length} cells as openpyxl reads them`, !bad.length && sh.n === s.cells.length, bad.slice(0, 4).join("; ") + ` (${sh.n} cells)`); }); }
  const book = f => P.xlsxRead(new Uint8Array(readFileSync(join(here, "ref", "xlsx", f))));
  { const sh = book("basic.xlsx").sheets[0], r = P.analyzeFile(P.xlsxSheetText(sh), { fname: "basic.xlsx" });
    const vals = [0.1, 1 / 3, -2.5e-300, 1.7976931348623157e308, 5e-324, 123456789012345.6, 0, 42, 0.30000000000000004];
    check("xlsx through the import: the header and nine rows, every number to the last digit", r.headerRow.join("|") === "Time (s)|Signal|Label|Flag|" && r.rows.length === 9 && vals.every((v, i) => r.cols[1][i] === v), JSON.stringify([r.headerRow, r.rows.length, r.cols[1]]));
    check("xlsx: text that reads as a number stays text (007, 1.5, 1e5), its mark gone", r.cols[2][0] === null && r.txt[2][0] === "007" && r.txt[2][1] === "1.5" && r.txt[2][8] === "1e5" && !JSON.stringify(r.txt).includes(P.XL_TXT) && !r.lines.join("").includes(P.XL_TXT), JSON.stringify(r.txt[2]));
    check("xlsx: a tab and a line break in a cell made spaces, a quote kept, an error kept as text", r.txt[2][2] === "a b" && r.txt[2][3] === 'say "hi"' && r.txt[2][4] === "two lines" && r.txt[2][7] === "#DIV/0!" && r.txt[4][0] === "#N/A", JSON.stringify(r.txt));
    check("xlsx: booleans as 1 and 0", r.cols[3][0] === 1 && r.cols[3][1] === 0 && r.cols[3][2] === null, JSON.stringify(r.cols[3]));
    check("xlsx: the sheet's name kept with the file's fields", r.xl.sheet === "Data" && r.meta["Excel sheet"] === "Data", JSON.stringify([r.xl, r.meta])); }
  { const r = P.analyzeFile(P.xlsxSheetText(book("dates.xlsx").sheets[0]), { fname: "dates.xlsx" });
    check("xlsx: dates and times by their number format read as dates and times", ["date", "date", "date", "time", "time", "date", "time"].every((k, i) => r.tkind[i + 1] === k) && r.tkind[0] === null && r.tkind[8] === null && r.tkind[9] === null && r.tkind[10] === "date" && r.tkind[11] === "time", JSON.stringify(r.tkind));
    check("xlsx: a date and time to the millisecond, a day before 1970, Excel's 1900 leap day passed", r.cols[3][0] === 1709294730.25 && r.cols[3][1] === -14182940 && r.cols[1][1] === -2203977600 && r.cols[2][1] === -2203891200, JSON.stringify([r.cols[3], r.cols[1], r.cols[2]]));
    check("xlsx: elapsed hours past a day, a time of day, minutes to a tenth", r.cols[5][0] === 180187 && r.cols[4][0] === 49510 && r.cols[11][0] === 150.5, JSON.stringify([r.cols[5], r.cols[4], r.cols[11]])); }
  { const r = P.analyzeFile(P.xlsxSheetText(book("mac1904.xlsx").sheets[0]), {});
    check("xlsx: the 1904 date system", r.cols[0][0] === -2082844800 + 86400 && r.cols[0][1] === 1709272800 && r.tkind[0] === "date", JSON.stringify(r.cols[0])); }
  { const b = book("sheets.xlsx"), r0 = P.analyzeFile(P.xlsxSheetText(b.sheets[0]), {}), r1 = P.analyzeFile(P.xlsxSheetText(b.sheets[1]), {}), r4 = P.analyzeFile(P.xlsxSheetText(b.sheets[4]), {});
    check("xlsx: a merged title and a blank row over the header: thirty rows under Shift, Counts, Note", r0.headerRow.join("|") === "Shift|Counts|Note" && r0.rows.length === 30 && r0.txt[2][7] === "spike", JSON.stringify([r0.headerRow, r0.rows.length]));
    check("xlsx: two frozen rows are names and units, a year as a name stays a name", r1.headerRow.join("|") === "Time (s)|Temperature (°C)|2019 (K)" && r1.rows.length === 12 && r1.xl.frozen === 2, JSON.stringify([r1.headerRow, r1.rows.length]));
    check("xlsx: three frozen rows are names, units and comments", r4.headerRow.join("|") === "Wavelength (nm)|Absorbance|Absorbance (a.u.)" && r4.xl.comm[1] === "sample A" && r4.xl.comm[2] === "sample B" && r4.rows.length === 8, JSON.stringify([r4.headerRow, r4.xl]));
    check("xlsx: the empty sheet holds nothing", b.sheets[2].n === 0, b.sheets[2].n); }
  { const r = P.analyzeFile(P.xlsxSheetText(book("formulas.xlsx").sheets[0]), {});
    check("xlsx: a column that is one formula is said, its cached values read; one formula in a column is not", r.xl.fx && r.xl.fx[1] === "=A2*2" && !(2 in r.xl.fx) && r.cols[1].join() === "2,4,6,8,10" && r.cols[2][0] === 15, JSON.stringify([r.xl, r.cols])); }
  // Kurve's own workbooks, read back
  const sheets = [{ name: "Spectra: run/1?", cols: [
      { name: "Wavelength", unit: "nm", vals: [400, 410.5, 420.25, null, 440], txt: { 3: "007" } },
      { name: "Absorbance", unit: "", comm: "sample A", vals: [0.1, 1 / 3, null, -2e-300, 5], txt: { 2: "n/a" } },
      { name: "When", unit: "", vals: [1709294730.25, 0, -2203891200, null, 86400 * 3], tfmt: "date" },
      { name: "Clock", unit: "s", vals: [0, 1.5, 49510, 180187, null], tfmt: "time" }] },
    { name: "spectra: RUN/1?", cols: [{ name: "", unit: "", vals: [1, 2, 3] }] },
    { name: "History", cols: [{ name: "x", vals: [] , txt: { 0: "_x0041_ & <tag> \"q\"", 1: " both ", 2: "a\u0001b" } }] }];
  const out = P.xlsxBytes(sheets), back = P.xlsxRead(out);
  check("xlsx written: read back with three sheets, names Excel takes, none twice", !back.fail && back.sheets.map(s => s.name).join("|") === "Spectra_ run_1_|spectra_ RUN_1_ (2)|History_" && back.by === "Kurve", JSON.stringify(back.fail || back.sheets.map(s => s.name)));
  { const s0 = back.sheets[0], r = P.analyzeFile(P.xlsxSheetText(s0), {});
    check("xlsx written: names, units and comments as three frozen rows", s0.frozen === 3 && r.headerRow.join("|") === "Wavelength (nm)|Absorbance|When|Clock (s)" && r.xl.comm[1] === "sample A", JSON.stringify([s0.frozen, r.headerRow, r.xl]));
    check("xlsx written: numbers to the last digit, text kept as text, an empty cell empty", r.cols[0].join() === "400,410.5,420.25,,440" && r.cols[1][1] === 1 / 3 && r.cols[1][3] === -2e-300 && r.txt[1][2] === "n/a" && r.txt[0][3] === "007" && r.cols[1][2] === null, JSON.stringify([r.cols[0], r.cols[1], r.txt]));
    check("xlsx written: dates and times come back as dates and times, to the millisecond", r.tkind[2] === "date" && r.tkind[3] === "time" && r.cols[2][0] === 1709294730.25 && r.cols[2][2] === -2203891200 && r.cols[3].slice(0, 4).join() === "0,1.5,49510,180187", JSON.stringify([r.tkind, r.cols[2], r.cols[3]])); }
  { const t = back.sheets[2].cols[0];
    check("xlsx written: _x0041_, entities, spaces and a control character survive", t[1] === "_x0041_ & <tag> \"q\"" && t[2] === " both " && t[3] === "a\u0001b", JSON.stringify(t)); }
  check("xlsx written: a sheet with no names has no header row and is not frozen", back.sheets[1].frozen === 0 && back.sheets[1].cols[0][0] === 1, JSON.stringify(back.sheets[1]));
  // zips: stored and deflated parts, the deflate of the browser stood in for by node's
  { const te = new TextEncoder(), a = te.encode("hello ".repeat(500)), b2 = te.encode("x"), z = P.zipWrite([{ name: "a.txt", data: a, z: new Uint8Array(zlib.deflateRawSync(a)) }, { name: "b.txt", data: b2 }]);
    const e = P.zipEntries(z), da = P.zipData(z, e.entries[0]), db = P.zipData(z, e.entries[1]);
    check("zip written and read: a deflated part and a stored one", e.entries.length === 2 && e.entries[0].method === 8 && e.entries[1].method === 0 && new TextDecoder().decode(da.data) === "hello ".repeat(500) && new TextDecoder().decode(db.data) === "x", JSON.stringify(e)); }
  // inflate against zlib, at every level (stored, fixed and dynamic codes), random and repetitive bytes
  { let bad = 0, n = 0, seed = 7; const rnd = () => (seed = (seed * 1103515245 + 12345) >>> 0) / 4294967296;
    for (const size of [0, 1, 10, 300, 5000, 70000, 300000]) for (const kind of ["rand", "text", "runs"]) for (const level of [0, 1, 6, 9]) {
      const d = new Uint8Array(size); for (let i = 0; i < size; i++) d[i] = kind === "rand" ? rnd() * 256 : kind === "text" ? "the quick brown fox 0123456789\n".charCodeAt((i * 7 + (rnd() < 0.1 ? 3 : 0)) % 31) : (i >> 9) & 255;
      const z = zlib.deflateRawSync(d, { level }); let g; try { g = P.inflateRaw(new Uint8Array(z), size); } catch (x) { g = null; }
      n++; if (!g || g.length !== size || g.some((v, i) => v !== d[i])) bad++;
      const g2 = P.inflateRaw(new Uint8Array(z), 0); if (g2.length !== size) bad++; }
    check(`inflate: ${n} streams of zlib's, each byte as written (with and without the size known)`, !bad, bad); }
  { let threw = 0; for (const z of [new Uint8Array([0xff, 0xff]), new Uint8Array([0x07]), new Uint8Array([0x01, 0x05, 0x00, 0x00, 0x00])]) { try { P.inflateRaw(z, 10); } catch (x) { threw++; } }
    check("inflate: damaged streams refused, not looped on", threw === 3, threw); }
  check("number formats: dates, times, elapsed, numbers", P.xlsxDateFmt("yyyy-mm-dd") === "d" && P.xlsxDateFmt("h:mm AM/PM") === "t" && P.xlsxDateFmt("[h]:mm:ss") === "e" && P.xlsxDateFmt("dd/mm/yyyy hh:mm") === "dt" && P.xlsxDateFmt('0.00 "days"') === null && P.xlsxDateFmt("0.0E+00") === null && P.xlsxDateFmt("General") === null && P.xlsxDateFmt("#,##0;[Red]-#,##0") === null && P.xlsxDateFmt("mmm") === "d" && P.xlsxDateFmt('[$-409]d-mmm-yy;@') === "d");
  check("serial days: 1, 59, 60, 61 in the 1900 system and 0 in 1904", P.xlsxSerialToUnix(1) === -2208988800 && P.xlsxSerialToUnix(59) === -2203977600 && P.xlsxSerialToUnix(60) === -2203977600 && P.xlsxSerialToUnix(61) === -2203891200 && P.xlsxSerialToUnix(0, true) === -2082844800);
  // a table from a web page
  { const g = P.htmlTable('<p>x</p><table><thead><tr><th rowspan="2">Sample</th><th colspan=2>Signal &amp; error</th></tr><tr><th>mV</th><th>&plusmn;</th></tr></thead><tbody><tr><td>A<br>1</td><td>1.5</td><td>0.1</td></tr><tr><td rowspan="2">B</td><td>2&nbsp;000</td><td><table><tr><td>in</td></tr></table>0.2</td></tr><tr><td>3</td><td></td></tr></tbody></table><table><tr><td>second</td></tr></table>');
    check("an HTML table: spans filled into each cell, entities read, a break a space, a nested table's rows its own, the first table only", JSON.stringify(g) === JSON.stringify([["Sample", "Signal & error", "Signal & error"], ["Sample", "mV", "±"], ["A 1", "1.5", "0.1"], ["B", "2 000", "in0.2"], ["B", "3", ""]]), JSON.stringify(g)); }
  check("no table in the HTML: nothing", P.htmlTable("<p>no table</p>") === null);
  // a large sheet, read and turned into text
  { const N = 200000, cols = [{ name: "t", unit: "s", vals: Array.from({ length: N }, (_, i) => i * 0.001) }, { name: "y", vals: Array.from({ length: N }, (_, i) => Math.sin(i / 1000)) }, { name: "z", vals: Array.from({ length: N }, (_, i) => i % 7 ? i / 3 : null) }];
    const te = new TextEncoder(), parts = P.xlsxParts([{ name: "Big", cols }]), z = P.zipWrite(parts.map(q => { const d = te.encode(q.text); return { name: q.name, data: d, z: new Uint8Array(zlib.deflateRawSync(d)) }; }));
    const t0 = Date.now(), b = P.xlsxRead(z), txt = P.xlsxSheetText(b.sheets[0]), r = P.analyzeFile(txt, {}), ms = Date.now() - t0;
    check(`xlsx: ${N} rows of three columns read, turned into text and imported in ${ms} ms`, r.rows.length === N && r.cols[1][123456] === Math.sin(123456 / 1000) && r.cols[2][7] === null && ms < 8000, `${r.rows.length} rows, ${ms} ms`);
    results.push(["note", `xlsx of ${N}×3 (${(z.length / 1e6).toFixed(1)} MB): read, text and import in ${ms} ms`, ""]); }
}

/* ---------- qudi's confocal files (QUDI_SPEC Q.1): files written as qudi's own code writes them ---------- */
{
  const dir = join(here, "ref", "qudi"), cases = JSON.parse(readFileSync(join(here, "ref", "fixtures", "qudi.json"), "utf8"));
  const near = (a, b) => Array.isArray(a) && Array.isArray(b) && a.length === b.length && a.every((v, i) => v === b[i] || (v != null && b[i] != null && Math.abs(v - b[i]) <= 1e-12 * Math.max(1, Math.abs(b[i]))));
  const exact = (a, b) => Array.isArray(a) && Array.isArray(b) && a.length === b.length && a.every((v, i) => v === b[i]);
  const axis = (ax, n) => ax && Array.isArray(ax.v) ? ax.v : ax ? Array.from({ length: n }, (_, k) => k === n - 1 ? ax.b : k * ((ax.b - ax.a) / (n - 1)) + ax.a) : null;   // NumPy's linspace
  for (const c of cases) {
    const q = P.qudiFile(readFileSync(join(dir, c.file), "utf8"), c.file), w = c.want, tag = `qudi ${c.gen} ${c.file.slice(17, 70)}`;
    if (!q || q.fail) { check(tag + ": read", false, q && q.fail); continue; }
    if (w.kind === "matrix") {
      const X = axis(q.x, q.nx), Y = axis(q.y, q.ny);
      check(`${tag}: a matrix of ${w.nx} × ${w.ny}, its X and Y the scan's positions (${w.xunit}), every value`, q.kind === "matrix" && q.nx === w.nx && q.ny === w.ny && near(X, w.x) && near(Y, w.y) && exact(q.z, w.z) && q.x.unit === w.xunit && q.y.unit === w.yunit && q.x.name === w.xname && q.y.name === w.yname,
        JSON.stringify({ k: q.kind, nx: q.nx, ny: q.ny, X: X && X.slice(0, 3), want: w.x.slice(0, 3), z0: q.z && q.z.slice(0, 3), wz: w.z.slice(0, 3), u: [q.x.unit, q.y.unit] }));
      if (w.channel != null) check(`${tag}: the channel ${w.channel}${w.back ? ", back" : ""}`, q.channel === w.channel && (w.back == null || q.back === w.back), q.channel);
    } else if (w.kind === "curve") {
      const X = axis({ a: q.x.a, b: q.x.b }, q.x.n);
      check(`${tag}: a 1D scan, a curve of ${w.x.length} points against ${w.xname} (${w.xunit})`, q.kind === "curve" && near(X, w.x) && exact(q.y, w.y) && q.x.unit === w.xunit && q.channel === w.channel, JSON.stringify([q.kind, X && X.slice(0, 2), q.channel]));
    } else {
      const X = axis(q.x, q.nx), Y = axis(q.y, q.ny), sh = q.sheets || [];
      check(`${tag}: a data file, the grid rebuilt from its own positions (${w.nx} × ${w.ny}), a sheet a channel${w.const == null ? " and the varying z" : ""}`, q.kind === "data" && q.nx === w.nx && q.ny === w.ny && near(X, w.x) && near(Y, w.y)
        && sh.length === w.sheets.length && w.sheets.every((ws, k) => near(sh[k].z, ws.z) && sh[k].zunit === ws.zunit && (ws.channel == null ? sh[k].channel == null : sh[k].channel === ws.channel)),
        JSON.stringify({ k: q.kind, nx: q.nx, ny: q.ny, n: sh.length, X: X && X.slice(0, 3), w: w.x.slice(0, 3) }));
    }
    if (w.meta) check(`${tag}: every header field kept as written`, Object.entries(w.meta).every(([k, v]) => q.meta[k] === v), JSON.stringify(Object.entries(w.meta).filter(([k, v]) => q.meta[k] !== v).slice(0, 2).map(([k, v]) => [k, v, q.meta[k]])));
  }
  { const old = cases.filter(c => c.want.placed === false); check("qudi: a header with ranges and an offset, no first and last position: the image says it is not placed, the others do not", old.length === 1 && cases.filter(c => c.gen === "classic" && c.want.kind === "matrix").every(c => (P.qudiFile(readFileSync(join(dir, c.file), "utf8"), c.file).placed === false) === (c.want.placed === false)));
    const t = readFileSync(join(dir, old[0].file), "utf8"); check("qudi: such an image without its Y range is refused in words", /lacks the image's X or Y range/.test((P.qudiFile(t.replace(/#Y image range.*\n/, ""), "a.dat") || {}).fail || "")); }
  // refusals and what is not qudi's
  const img = readFileSync(join(dir, cases.find(c => c.gen === "classic" && c.want.kind === "matrix").file), "utf8");
  check("qudi: a classic image whose header lost its Y range is refused in words", /lacks the image's X or Y range/.test((P.qudiFile(img.replace(/#Y image min: .*\n/, ""), "a.dat") || {}).fail || ""));
  { const dep = readFileSync(join(dir, cases.find(c => /confocal_depth_image/.test(c.file)).file), "utf8");
    check("qudi: a depth image whose header lost its Z min is still a depth image, refused for its Z range", /lacks the image's X or Z range/.test((P.qudiFile(dep.replace(/#Z image min: .*\n/, ""), "b.dat") || {}).fail || "")); }
  check("qudi: a ragged matrix is refused in words", /not a matrix/.test((P.qudiFile(img.replace(/\n([0-9.e+-]+)\t/, "\n$1\t1\t"), "a.dat") || {}).fail || ""));
  const iq = readFileSync(join(dir, cases.find(c => c.gen === "iqo" && c.want.kind === "matrix").file), "utf8");
  check("qudi: a new-format scan whose data do not fit its axes is refused in words", /its axes make/.test((P.qudiFile(iq.replace(/\n[^\n#]+\n$/, "\n"), "x.dat") || {}).fail || ""));
  check("qudi: an ordinary table, and another qudi module's file with no scan axes, are not taken", P.qudiFile("x\ty\n1\t2\n2\t3\n", "t.txt") === null && P.qudiFile("# [General]\n# timestamp=2026-11-19T12:00:00\n# \n# [Metadata]\n# frequency=2870000000.0\n# \n# ---- END HEADER ----\n1\t2\n", "odmr.dat") === null);
  const dat = readFileSync(join(dir, cases.find(c => c.gen === "classic" && c.want.kind === "data").file), "utf8").split("\n"), hd = dat.filter(l => l.startsWith("#")), rows = dat.filter(l => l && !l.startsWith("#"));
  check("qudi: a data file whose pixels are not a grid comes in as a table", (P.qudiFile(hd.concat([rows[1], rows[0]], rows.slice(2)).join("\n"), "d.dat") || {}).table === true);
  check("qudi: Python reprs as qudi-core writes them", JSON.stringify([P.qudiRepr("'x'"), P.qudiRepr("(-5e-06, 5e-06)"), P.qudiRepr("100"), P.qudiRepr("500.0"), P.qudiRepr("None"), P.qudiRepr("{'x': 0.0}")]) === JSON.stringify(["x", [-5e-06, 5e-06], 100, 500, null, "{'x': 0.0}"]));
}

/* ---------- instruments' files (FILES_SPEC F.1): real ones published with papers, cut to a few rows (tools/ref/files/SOURCES.md), and
   made ones; what each must read as is from tools/ref/file_fixtures.py, which reads each by its own format. People's own files, when
   there are any, in tools/ref/private/, never committed, each with its reading beside it (<file>.json, a case as the fixture's). ---------- */
{
  const dir = join(here, "ref", "files"), cases = JSON.parse(readFileSync(join(here, "ref", "fixtures", "files.json"), "utf8")).cases.map(c => Object.assign(c, { dir }));
  const priv = join(here, "ref", "private"); let own = []; try { own = readdirSync(priv).filter(f => f.endsWith(".json")); } catch (e) {}
  own.forEach(f => cases.push(Object.assign(JSON.parse(readFileSync(join(priv, f), "utf8")), { dir: priv })));
  const same = (a, b) => a === b || (a != null && b != null && Math.abs(a - b) <= 1e-12 * Math.max(1, Math.abs(b)));
  for (const c of cases) {
    const dt = P.decodeText(new Uint8Array(readFileSync(join(c.dir, c.file)))), text = dt.text, r = P.analyzeFile(text, { fname: c.file }), tag = `file ${c.file}`;
    check(`${tag}: its characters read as ${c.enc}`, dt.enc === c.enc, dt.enc);
    if (c.rows != null) check(`${tag}: ${c.rows} rows${c.first ? ", the first and the last as written" : ""}`, r.rows.length === c.rows && (!c.first || (r.ncol === c.first.length && c.first.every((v, j) => same(r.cols[j][0], v)) && c.last.every((v, j) => same(r.cols[j][c.rows - 1], v)))), JSON.stringify([r.rows.length, r.ncol, r.rows[0], c.first]).slice(0, 300));
    if (c.names !== undefined) { const g = r.headerRow && r.headerRow.map(h => { const q = P.splitColName(h); return [q.long, q.unit]; }), w = c.names, plain = s => s.replace(/^<(.*)>$/, "$1");
      check(`${tag}: ${w ? "its columns' names and units" : "no names, and none made up"}`, w ? !!g && w.every((q, j) => (g[j][0] === q[0] || plain(g[j][0]) === q[0]) && (g[j][1] === q[1] || (!q[1] && P.guessUnit(q[0]) === g[j][1]))) : !g, JSON.stringify(g).slice(0, 300)); }
    if (c.roles) check(`${tag}: what each column is`, r.roles.join() === c.roles, r.roles.join());
    if (c.meta) { const g = Object.assign({}, r.meta), n = g.Notes; delete g.Notes; const w = c.meta, ks = [...new Set([...Object.keys(g), ...Object.keys(w)])], bad = ks.filter(k => g[k] !== w[k]);
      check(`${tag}: ${Object.keys(w).length ? `every one of its ${Object.keys(w).length} header fields, and no other` : "no header fields made up"}`, !bad.length, bad.slice(0, 6).map(k => `${k}: ${JSON.stringify(g[k])}, not ${JSON.stringify(w[k])}`).join("; "));
      check(`${tag}: ${c.notes ? "its sentences kept as notes" : "no notes"}`, (n || null) === (c.notes || null), `${n}, not ${c.notes}`);
      const cols = {}; (r.colMeta || []).forEach((m, k) => { if (m) cols[k] = m; }); const kk = [...new Set([...Object.keys(cols), ...Object.keys(c.cols)])], bc = [];
      kk.forEach(k => { const a = cols[k] || {}, b = c.cols[k] || {}; [...new Set([...Object.keys(a), ...Object.keys(b)])].forEach(q => { if (a[q] !== b[q]) bc.push(`${k} ${q}: ${JSON.stringify(a[q])}, not ${JSON.stringify(b[q])}`); }); });
      if (kk.length) check(`${tag}: the fields of each of ${Object.keys(c.cols).length} columns`, !bc.length, bc.slice(0, 5).join("; ")); }
    if (c.some) { const bad = Object.entries(c.some).filter(([k, v]) => (r.meta[k] === undefined ? null : r.meta[k]) !== v); check(`${tag}: ${Object.keys(c.some).length} of its fields as written`, !bad.length, bad.map(([k, v]) => `${k}: ${JSON.stringify(r.meta[k])}, not ${JSON.stringify(v)}`).join("; ")); }
  }
  results.push(["note", `${cases.length - own.length} instruments' files, and ${own.length} of people's own`, ""]);
  for (const e of JSON.parse(readFileSync(join(here, "ref", "fixtures", "files.json"), "utf8")).encodings) { const u = new Uint8Array(Buffer.from(e.b64, "base64")), a = P.decodeText(u), g = P.decodeText(u, e.enc);
    if (e.found) check(`characters, ${e.name}: found as ${e.enc}, each as Python wrote it`, a.enc === e.enc && a.text === e.text, `${a.enc} ${JSON.stringify(a.text.slice(0, 60))}`);
    else check(`characters, ${e.name}: read as ${e.enc} when chosen, each as Python wrote it`, g.text === e.text, JSON.stringify(g.text.slice(0, 60))); }
  { const V = JSON.parse(readFileSync(join(here, "ref", "fixtures", "files.json"), "utf8")).values, near = (a, b) => a != null && Math.abs(a - b) <= 1e-12 * Math.max(1, Math.abs(b));
    const bd = V.dates.filter(d => { const q = P.fieldValue(d.s, { order: d.order }); return !(q && q.kind === "date" && q.clock === d.clock && (d.t == null || q.t === d.t) && !!q.tod === !!d.tod && (q.amb || null) === (d.amb || null)); });
    check(`a field's value: ${V.dates.length} dates and times in ${21 + 13} forms, each the moment Python wrote`, !bd.length, bd.slice(0, 5).map(d => `${d.s} → ${JSON.stringify(P.fieldValue(d.s, { order: d.order }))}, not ${d.clock}`).join("; "));
    const bn = V.numbers.filter(d => { const q = P.fieldValue(d.s, { dec: d.dec }); return !(q && q.kind === "num" && near(q.v, d.v) && q.u === d.u); });
    check(`…${V.numbers.length} numbers with their units, by the mark they show or the file's`, !bn.length, bn.slice(0, 6).map(d => `${d.s} → ${JSON.stringify(P.fieldValue(d.s, { dec: d.dec }))}, not ${d.v} ${d.u}`).join("; "));
    const bt = V.texts.filter(d => { const q = P.fieldValue(d.s); return !(q && q.kind === "text" && q.n === d.n); });
    check(`…${V.texts.length} that are neither stay text (a version, a range, an impossible date)`, !bt.length, bt.slice(0, 6).map(d => `${d.s} → ${JSON.stringify(P.fieldValue(d.s))}, not text with ${d.n}`).join("; "));
    check("which of 12/08 is the day, from the dates beside it", P.dateOrder(["12/08/2026", "4/14/20 7:35:13 PM"]) === "mdy" && P.dateOrder(["12/08/2026", "31/01/2026"]) === "dmy" && P.dateOrder(["12/08/2026"]) === null && P.dateOrder(["14/4/2026", "4/14/2026"]) === null && P.dateOrder(["2026-12-13"]) === null); }
  { const R = f => Array.from({ length: 30 }, (_, i) => f(i)).join("\n"), z = n => String(n).padStart(2, "0");
    const a = P.analyzeFile("Zeit;Temperatur (°C)\n" + R(i => `08.12.2026 10:${z(i)}:00;${(20 + i / 8).toFixed(3).replace(".", ",")}`));
    check("a logger's column of 08.12.2026 10:37:21 is a date and time, and X", a.roles.join() === "x,y" && a.tkind[0] === "date" && a.cols[0][1] - a.cols[0][0] === 60 && a.cols[0][0] === Date.UTC(2026, 11, 8, 10) / 1000 && !a.txt[0], JSON.stringify([a.roles, a.tkind, a.cols[0].slice(0, 2)]));
    const b = P.analyzeFile("t,V\n" + R(i => `08/${z(12 + (i >> 1))}/2022 ${10 + (i % 2)}:00:00,${i}`));
    check("…08/26/2022: the month first, as 26 shows", b.tkind[0] === "date" && b.cols[0][28] === Date.UTC(2022, 7, 26, 10) / 1000 && !b.dates[0].amb, JSON.stringify([b.tkind, b.dates]));
    const c = P.analyzeFile("t,V\n" + R(i => `12/08/2026 10:${z(i)},${i}`)), d = P.analyzeFile("t,V\n" + R(i => `12/08/2026 10:${z(i)},${i}`), { order: "mdy" });
    check("…12/08/2026 on every line: the day first, said not to be sure, the month when chosen", c.dates[0].amb && c.cols[0][0] === Date.UTC(2026, 7, 12, 10) / 1000 && d.cols[0][0] === Date.UTC(2026, 11, 8, 10) / 1000, JSON.stringify([c.dates, d.dates]));
    const e = P.analyzeFile("Sample,Mass\n" + R(i => `Probe ${i} May,${i}`)); check("…names with a month's word in them stay names", e.tkind[0] === null && e.txt[0][0] === "Probe 0 May", JSON.stringify(e.tkind)); }
  // Import settings kept by name (F.4): a file read, its settings kept, and other files read by them or refused in words.
  { const row = (n, f) => Array.from({ length: n }, (_, i) => f(i)).join("\n"), keep = (res, use, o = {}) => P.readingCheck(JSON.parse(JSON.stringify(Object.assign(P.readingOf(Object.assign({ res, use, opt: {}, fixes: {} }, o)), { name: "T", files: "*.asc", id: "r1" })))).ok;
    const andor = (dx, dec) => row(30, i => `${(637.1 + i / 4 + dx).toFixed(2).replace(".", dec)}\t${1000 + i}`) + "\n\nExposure Time (secs):\t1.09\n";
    const a = P.analyzeFile(andor(0, ".")), R = keep(a, ["x", "y"]); R.columns[0].name = "Wavelength"; R.columns[0].unit = "nm"; R.columns[1].name = "Counts";
    check("settings kept: tab, each file's own decimal mark, X and Y, a pattern", R.delimiter === "tab" && R.decimal === "auto" && R.seen === "point" && R.columns.map(c => c.use).join() === "x,y" && R.firstLine === null, JSON.stringify(R));
    const b = P.readingRead(andor(5, ","), "Nr4.asc", R);
    check("…another file, with decimal commas: read by them, its columns named", !b.fail && b.res.cols[0][1] === 642.35 && b.res.headerRow.join("|") === "Wavelength (nm)|Counts" && b.use.join() === "x,y" && b.res.meta["Exposure Time (secs)"] === "1.09", JSON.stringify([b.fail, b.res && b.res.headerRow]));
    const why = t => P.readingRead(t, "x.asc", R).fail;
    check("…three columns refused", why(row(30, i => `${i}.5\t${i}\t${i * 2}`)) === "3 columns, not 2", why(row(30, i => `${i}.5\t${i}\t${i * 2}`)));
    check("…another delimiter refused", why(row(30, i => `${i}.5;${i}`)) === "its columns are set apart by a semicolon, not a tab", why(row(30, i => `${i}.5;${i}`)));
    check("…no numbers refused", why("only words here\nand here\n") === "no rows of numbers in it", why("only words here\nand here\n"));
    const n = P.analyzeFile("Wavelength (nm),Dark,Signal,Err\n" + row(30, i => `${400 + i},${i % 3},${i * i},1`)), N = keep(n, ["x", "skip", "y", "e"]);
    const m = P.readingRead("Time (s),Signal,Err,Wavelength (nm),Dark,Temperature (K)\n" + row(30, i => `${i},${i * 2},1,${500 + i},0,300`), "m.csv", N);
    check("columns moved and added are found by their names, the unknown kept as data and said", !m.fail && m.use.join() === "data,y,e,x,skip,data" && m.note === "2 columns the settings do not name are kept as data", JSON.stringify([m.fail, m.use, m.note]));
    const c2 = P.readingRead("Time (s),Dark,Signal,Err\n" + row(30, i => `${i},0,${i},1`), "t.csv", N), c3 = P.readingRead("Wavelength (um),Dark,Signal,Err\n" + row(30, i => `${i / 100},0,${i},1`), "u.csv", N), c4 = P.readingRead("Wavelength (nm),Dark,Sample 7,Err\n" + row(30, i => `${i},0,${i},1`), "s.csv", N);
    check("another X or X in another unit refused; a curve named after another sample taken", c2.fail === "column A is Time (s), not Wavelength (nm)" && c3.fail === "X is in um, not nm" && !c4.fail && c4.res.headerRow[2] === "Sample 7", JSON.stringify([c2.fail, c3.fail, c4.fail]));
    const T = Object.assign({}, R, { firstLine: 3, columns: [{ use: "x" }, { use: "y" }] }), t1 = P.readingRead(andor(0, "."), "a.asc", T), t2 = P.readingRead("a\nb\nc d\n" + andor(0, "."), "a.asc", T);
    check("a first line that was typed: kept to, and refused where no numbers are", !t1.fail && t1.res.rows.length === 28 && t2.fail === "line 3, where its data should start, holds no numbers", JSON.stringify([t1.fail, t1.res && t1.res.rows.length, t2.fail]));
    const h = P.analyzeFile(row(20, i => `${i};${i},125`)), H = keep(h, ["x", "y"]), h2 = P.readingRead(row(20, i => `${i};${i + 1},50${i % 10}`), "h.txt", keep(P.analyzeFile(row(20, i => `${i};${i},5`)), ["x", "y"]));
    check("a mark that could be either is read as the settings' first file showed it", !h2.fail && h2.res.cols[1][0] === 1.5, JSON.stringify([h2.fail, h2.res && h2.res.cols[1].slice(0, 2)]));
    const bad = o => (P.readingCheck(o).fail || "").slice(0, 200), base = { columns: [{ use: "x" }, { use: "y" }] };
    check("settings written by hand: what is wrong is said with what it can be", !P.readingCheck(base).fail && /“delimiter” is "tabs"; it can be auto, tab, semicolon, comma, pipe or spaces/.test(bad({ ...base, delimiter: "tabs" })) && /column 2 is used as "z"/.test(bad({ columns: [{ use: "x" }, { use: "z" }] })) && /names? no columns/.test(bad({})) && /“firstLine” is 0/.test(bad({ ...base, firstLine: 0 })) && /“steps” is \["fft"\]/.test(bad({ ...base, steps: ["fft"] })) && bad(null) && bad([]) && bad({ columns: [null] }), JSON.stringify([bad({ ...base, delimiter: "tabs" }), bad({})]));
    check("patterns of names: * and ?, several, capitals alike, brackets as they are", P.globOk("*.asc", "NV_1.ASC") && P.globOk("Nr*_BG.asc; x?.txt", "x7.txt") && !P.globOk("x?.txt", "x77.txt") && P.globOk("a (1).*", "a (1).dat") && !P.globOk("*.asc", "a.asc.txt") && !P.globOk("", "a") && P.globOk("Nr*", "Nr1_BG.asc"));
    // Every instrument's file of the corpus by its own settings: the same reading again.
    const F = JSON.parse(readFileSync(join(here, "ref", "fixtures", "files.json"), "utf8")).cases, off = [];
    for (const c of F) { const p = join(here, "ref", "files", c.file); if (!existsSync(p)) continue; const text = P.decodeText(new Uint8Array(readFileSync(p))).text, r = P.analyzeFile(text, { fname: c.file }), use = r.cols.map((v, i) => !v.some(q => q != null) ? "skip" : r.roles[i] === "x" ? "x" : r.roles[i] === "e" ? "e" : "y"), k = keep(r, use); if (!k) { off.push(c.file + ": not kept"); continue; }
      const q = P.readingRead(text, c.file, k); if (q.fail || q.use.join() !== use.join() || JSON.stringify(q.res.cols) !== JSON.stringify(r.cols)) off.push(`${c.file}: ${q.fail || q.use.join()}`); }
    check(`the ${F.length} instruments' files each read again by their own settings, alike`, !off.length, off.slice(0, 6).join("; ")); }
  { const t = "a: 1\n__proto__: 2\nconstructor: 3\n" + Array.from({ length: 40 }, (_, i) => i + "\t" + i * 2).join("\n"), r = P.analyzeFile(t); check("a header's names that are JavaScript's own (__proto__, constructor) are fields like any", r.meta.proto === "2" && r.meta.constructor === "3" && Object.keys(r.meta).length === 3, JSON.stringify(r.meta)); }
  { const t = Array.from({ length: 2500 }, (_, i) => `Field ${i}: ${i}`).join("\n") + "\n" + Array.from({ length: 40 }, (_, i) => i + "\t" + i * 2).join("\n"), t0 = Date.now(), r = P.analyzeFile(t); check("2500 fields: 2000 kept, and 500 counted as left out", Object.keys(r.meta).length === 2000 && r.hdr.dropped === 500 && Date.now() - t0 < 1500, JSON.stringify([Object.keys(r.meta).length, r.hdr.dropped, Date.now() - t0])); }
}

// A file with one column: the line over it is its name whole, with its unit; a sentence or a field is a note (2.1.2027).
{ const h = s => { const r = P.analyzeFile(s + "\n525.3\n411\n426.5\n470.3\n"); return [(r.headerRow || [null])[0], r.single && r.rows.length]; }, w = (s, n) => check(`one column under "${s.replace(/\n/g, "\\n")}": ${n ? "named " + n : "a note"}`, JSON.stringify(h(s)) === JSON.stringify([n, 4]), JSON.stringify(h(s)));
  w("Strength (MPa)", "Strength (MPa)"); w("Time to failure (h)", "Time to failure (h)"); w("# Strength [MPa]", "Strength [MPa]"); w('"Bar length"', "Bar length"); w("Counts", "Counts"); w("Lamp test, May\nStrength (MPa)", "Strength (MPa)"); w("Lifetimes of the lamps tested in May", null); w("Exposure time: 3 s", null); w("Measured by hand.", null); }

for (const [state, name, detail] of results) {
  if (state === "ok") console.log(`  ok   ${name}`);
  else if (state === "note") console.log(`  --   ${name}`);
  else console.log(`  FAIL ${name}${detail ? `  (${detail})` : ""}`);
}
console.log(`\n${pass} passed, ${fail} failed`);
process.exit(fail ? 1 : 0);
