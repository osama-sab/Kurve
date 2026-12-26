/* What Kurve says while a person works (ux/spec/FRAME_SPEC.md §2): every message written out in the source (toast, sbSay), with its length,
   its sentences and the ones past the rules.   node tools/ux/said.mjs [kurve.html] [--list] [--all] */
import { readFileSync } from "node:fs";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";
const here = dirname(fileURLToPath(import.meta.url)), file = process.argv[2] && !process.argv[2].startsWith("-") ? process.argv[2] : join(here, "..", "..", "kurve.html");
const src = readFileSync(resolve(file), "utf8"), out = [];
// a string or a template starting at i, its ${…} told as "…": [text, end]
function lit(i) { const q = src[i]; if (!"\"'`".includes(q)) return null; let s = "", j = i + 1; for (; j < src.length; j++) { const c = src[j]; if (c === "\\") { const m = /^\\u([0-9a-fA-F]{4})/.exec(src.slice(j, j + 6)); if (m) { s += String.fromCharCode(parseInt(m[1], 16)); j += 5; } else { s += src[j + 1]; j++; } continue; } if (c === q) return [s, j + 1];
    if (q === "`" && c === "$" && src[j + 1] === "{") { let d = 1, k = j + 2; for (; k < src.length && d; k++) { if ("\"'`".includes(src[k])) { const r = lit(k); if (r) { k = r[1] - 1; continue; } } if (src[k] === "{") d++; else if (src[k] === "}") d--; } s += "‹›"; j = k - 1; continue; } s += c; } return null; }
for (const m of src.matchAll(/\b(toast|sbSay)\(/g)) { let i = m.index + m[0].length; const line = src.slice(0, i).split("\n").length; let d = 1, cur = "", end = i;   // the first argument, its literals put together
  const parts = []; for (; end < src.length && d; end++) { const c = src[end]; if ("\"'`".includes(c)) { const r = lit(end); if (r) { parts.push(r[0]); end = r[1] - 1; continue; } } if ("([{".includes(c)) d++; else if (")]}".includes(c)) d--; else if (c === "," && d === 1) break; }
  parts.filter(t => t.trim().length > 3).forEach(t => out.push({ line, t: t.replace(/\s+/g, " ").trim(), how: m[1] })); }
const uniq = [...new Map(out.map(o => [o.t, o])).values()], len = uniq.map(o => o.t.replace(/‹›/g, "abcdef").length).sort((a, b) => a - b), sents = t => (t.match(/[.!?](\s|$)/g) || []).length;
const refusal = t => /\b(cannot|can't|needs?|no |not |nothing|first|only|at least|must|there is|have no|has no|too|locked|blocked|stopped|computed|outside|failed|more than|worked out|out of date|read only)\b/i.test(t), lim = t => refusal(t) ? 100 : 60, L = o => o.t.replace(/‹›/g, "abcdef").length, bad = uniq.filter(o => L(o) > lim(o.t));
console.log(`${uniq.length} messages; median ${len[len.length >> 1]} characters, ${len.filter(n => n > 90).length} longer than 90; ${uniq.filter(o => sents(o.t) > 1).length} of two sentences or more; ${bad.length} past the rules (60 characters, 100 for a refusal)`);
if (process.argv.includes("--list")) bad.sort((a, b) => L(b) - L(a)).forEach(o => console.log(String(L(o)).padStart(4), String(o.line).padStart(6), o.t)); if (process.argv.includes("--all")) uniq.forEach(o => console.log(String(L(o)).padStart(4), String(o.line).padStart(6), o.t));
if (process.argv.includes("--max")) { const mx = +process.argv[process.argv.indexOf("--max") + 1]; if (bad.length > mx) { console.log(`FAIL ${bad.length} messages past the rules, ${mx} allowed`); process.exit(1); } console.log(`passed: ${bad.length} of at most ${mx}`); }
