/* The fonts that come with the program, given to the page at the addresses it asks for (DESKTOP_SPEC, "How it is built"): Google's
   style sheets, their font files, and Fontsource's TrueType files for a PDF. Nothing is fetched: an address this does not know has
   no answer, and main.js refuses it. */
"use strict";
const fs=require("node:fs"), path=require("node:path");
const FILES="https://fonts.gstatic.com/kurve/";
// "U+0-FF, U+131" as pairs of numbers.
const ranges=s=>String(s||"").split(",").map(q=>/^\s*U\+([0-9A-F]+)(?:-([0-9A-F]+))?\s*$/i.exec(q)).filter(Boolean).map(m=>[parseInt(m[1],16),parseInt(m[2]||m[1],16)]);
module.exports=function(dir){
  const index=JSON.parse(fs.readFileSync(path.join(dir,"index.json"),"utf8")), names=new Set(); Object.values(index).forEach(f=>f.faces.forEach(q=>names.add(q.file)));
  const read=f=>fs.readFileSync(path.join(dir,f));
  // One family of a css2 address: "Name", "Name:wght@400;700", "Name:ital,opsz,wght@0,8..60,400;1,8..60,600".
  function faces(spec,text){ const [nm,ax]=spec.split(":"), F=index[nm.replace(/\+/g," ").trim()]; if(!F) return null; let want=[[0,400]];
    if(ax){ const [tags,vals]=ax.split("@"), T=tags.split(","), iw=T.indexOf("wght"), ii=T.indexOf("ital"); want=String(vals||"").split(";").map(v=>{ const q=v.split(","); return [ii<0?0:+q[ii]||0,iw<0?400:parseInt(q[iw],10)||400]; }); }
    const chars=text==null?null:[...new Set(text)].map(c=>c.codePointAt(0)), out=[];
    for(const [it,w] of want){ const st=it?"italic":"normal", got=F.faces.filter(q=>q.w===w&&q.st===st);
      for(const q of got){ if(chars&&q.range){ const R=ranges(q.range); if(!chars.some(c=>c>32&&R.some(([a,b])=>c>=a&&c<=b))) continue; }
        out.push(`/* ${q.sub} */\n@font-face {\n  font-family: '${nm.replace(/\+/g," ").trim()}';\n  font-style: ${st};\n  font-weight: ${w};\n  font-display: swap;\n  src: url(${FILES}${q.file}) format('woff2');${q.range?`\n  unicode-range: ${q.range};`:""}\n}`); } }
    return out; }
  // {status, type, body} for an address, or null when it is none of the fonts'.
  return function answer(url){ let u; try{ u=new URL(url); }catch(e){ return null; }
    if(u.hostname==="fonts.googleapis.com"&&u.pathname==="/css2"){ const text=u.searchParams.has("text")?u.searchParams.get("text"):null, out=[]; u.searchParams.getAll("family").forEach(f=>{ const q=faces(f,text); if(q) out.push(...q); });
      return out.length?{status:200,type:"text/css; charset=utf-8",body:Buffer.from(out.join("\n"),"utf8")}:{status:400,type:"text/plain",body:Buffer.from("No such font in Kurve.")}; }
    if(u.hostname==="fonts.gstatic.com"){ const f=u.pathname.replace(/^\/kurve\//,""); return names.has(f)?{status:200,type:"font/woff2",body:read(f)}:{status:404,type:"text/plain",body:Buffer.from("")}; }
    if(u.hostname==="cdn.jsdelivr.net"){ const m=/^\/fontsource\/fonts\/([a-z0-9-]+)@latest\/(latin-(?:400|700)-(?:normal|italic))\.ttf$/.exec(u.pathname), f=m&&`${m[1]}-${m[2]}.ttf`;
      return m&&fs.existsSync(path.join(dir,f))?{status:200,type:"font/ttf",body:read(f)}:{status:404,type:"text/plain",body:Buffer.from("")}; }
    return null; }; };
