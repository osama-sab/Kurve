/* Puts in app/ what the program shows: kurve.html as it is in the repository, and the fonts that come with it
   (DESKTOP_SPEC, "No network"). The fonts are Fontsource's packages of Google's, in the page's own list (FONT_LIB) and the
   interface's: of each the regular and the bold, upright and italic, every script Kurve's users write in, and the medium weights
   the interface has; and their Latin faces as TrueType, which a PDF embeds. fonts.js answers for them. */
import fs from "node:fs"; import path from "node:path"; import {createRequire} from "node:module"; import {fileURLToPath} from "node:url"; import vm from "node:vm"; import {execFileSync} from "node:child_process";
const here=path.dirname(fileURLToPath(import.meta.url)), require=createRequire(import.meta.url), woff2=require("wawoff2");
const SUBSETS=["latin","latin-ext","greek","greek-ext","cyrillic","cyrillic-ext","vietnamese","extra","math","symbols","symbols2"], UI=["IBM Plex Sans","IBM Plex Mono","Geist","Geist Mono","Source Sans 3","Source Serif 4"];
const out=path.join(here,"app"), fdir=path.join(out,"fonts"), stamp=path.join(fdir,"made.json");
const html=fs.readFileSync(path.join(here,"..","kurve.html"),"utf8");
// The families the page names, so that one added to its list and missing here is an error and not a font that never shows.
const lib=html.slice(html.indexOf("const FONT_LIB=["),html.indexOf("const KURVE_FONT")), fams=new Set([...lib.matchAll(/,"(?:sans|serif|mono)","([^"]+)"\]/g)].map(m=>m[1]).concat(UI));
const idOf=f=>f.toLowerCase().replace(/[^a-z0-9]+/g,"-"), pkg=f=>path.join(here,"node_modules","@fontsource",idOf(f));
const lack=[...fams].filter(f=>!fs.existsSync(pkg(f))); if(lack.length){ console.error(`No package for ${lack.join(", ")}: npm i -D @fontsource/${lack.map(idOf).join(" @fontsource/")} in desktop/`); process.exit(1); }
/* The page speaks of "this browser" wherever something is kept or refused by it; in the program that is this computer. The words
   alone are changed, and the page is read once more as a program to be sure of it. */
const SAY=[[/\b(T|t)his browser\b/g,"$1his computer"],[/\b(a|that|another) browser window\b/g,"$1 window"],[/\b(T|t)he browser(?='s|[ .,:;)])/g,"$1he computer"]]; let words=0, said=html; for(const [a,b] of SAY) said=said.replace(a,(...m)=>{ words++; return b.replace("$1",m[1]); });
for(const m of said.matchAll(/<script>([\s\S]*?)<\/script>/g)) new vm.Script(m[1]);
fs.mkdirSync(fdir,{recursive:true}); fs.writeFileSync(path.join(out,"kurve.html"),said);
// Which build this is, for About and for a report of something wrong: the commit, a + when the files are not exactly it, and now.
const git=(...a)=>{ try{ return execFileSync("git",a,{cwd:here,encoding:"utf8",stdio:["ignore","pipe","ignore"]}).trim(); }catch(e){ return ""; } };
fs.writeFileSync(path.join(out,"build.json"),JSON.stringify({commit:git("rev-parse","--short=7","HEAD")+(git("status","--porcelain","--untracked-files=no","--","../kurve.html",".")?"+":""),at:Date.now()}));
const key=JSON.stringify({v:3,fams:[...fams].sort().map(f=>[f,JSON.parse(fs.readFileSync(path.join(pkg(f),"package.json"),"utf8")).version])});
if(fs.existsSync(stamp)&&fs.readFileSync(stamp,"utf8")===key){ console.log(`app/ is up to date: kurve.html (${words} times "computer" for "browser"), fonts as before`); process.exit(0); }
fs.rmSync(fdir,{recursive:true,force:true}); fs.mkdirSync(fdir,{recursive:true});
const index={}, notes=[]; let n=0, bytes=0;
for(const f of [...fams].sort()){ const id=idOf(f), dir=pkg(f), faces=[];
  for(const w of UI.includes(f)?[400,500,600,700]:[400,700]) for(const st of ["normal","italic"]){
    const css=path.join(dir,`${w}${st==="italic"?"-italic":""}.css`); if(!fs.existsSync(css)) continue;
    for(const m of fs.readFileSync(css,"utf8").matchAll(/@font-face\s*\{([^}]*)\}/g)){ const url=/url\(\.\/files\/([^)]+\.woff2)\)/.exec(m[1]), rng=/unicode-range:\s*([^;]+);/.exec(m[1]); if(!url) continue;
      const sub=url[1].slice(id.length+1).replace(/-\d+-(normal|italic)\.woff2$/,""); if(!SUBSETS.includes(sub)||(w!==400&&w!==700&&!/^latin/.test(sub))) continue;
      const src=path.join(dir,"files",url[1]), b=fs.readFileSync(src); fs.writeFileSync(path.join(fdir,url[1]),b); n++; bytes+=b.length; faces.push({w,st,sub,file:url[1],range:rng?rng[1].trim():""});
      if(sub==="latin"&&(w===400||w===700)){ const ttf=Buffer.from(await woff2.decompress(b)); fs.writeFileSync(path.join(fdir,`${id}-latin-${w}-${st}.ttf`),ttf); bytes+=ttf.length; } } }
  index[f]={id,faces}; const lic=["LICENSE","OFL.txt"].map(q=>path.join(dir,q)).find(q=>fs.existsSync(q)); notes.push(`${f}\n${"=".repeat(f.length)}\n\n${lic?fs.readFileSync(lic,"utf8").trim():"(no licence file in its package)"}\n`); }
fs.writeFileSync(path.join(fdir,"index.json"),JSON.stringify(index)); fs.writeFileSync(path.join(fdir,"LICENSES.txt"),notes.join("\n\n")); fs.writeFileSync(stamp,key);
console.log(`app/: kurve.html and ${n} font files of ${fams.size} families, ${(bytes/1e6).toFixed(1)} MB`);
